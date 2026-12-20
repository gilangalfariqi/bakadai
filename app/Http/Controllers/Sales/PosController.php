<?php

declare(strict_types=1);

namespace App\Http\Controllers\Sales;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\DailyCashClosing;
use App\Models\ProductPackTier;
use App\Models\SalesOrder;
use App\Models\SalesPayment;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Sales\Services\PosCheckoutService;
use App\Modules\Security\Services\OwnerPinGuard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class PosController extends Controller
{
    public function index(): Response
    {
        $warehouses = Warehouse::query()->where('is_active', true)->orderByDesc('is_default')->get(['id', 'code', 'name', 'type']);
        $customers = Customer::query()->with('creditAccount')->where('is_active', true)->orderBy('name')->get();
        $packTiers = ProductPackTier::query()->with(['style', 'items'])->get();

        $recentOrders = SalesOrder::query()
            ->with(['customer', 'payments'])
            ->latest('sold_at')
            ->limit(20)
            ->get();

        return Inertia::render('pos/cashier', [
            'warehouses' => $warehouses,
            'customers' => $customers,
            'packTiers' => $packTiers,
            'recentOrders' => $recentOrders,
        ]);
    }

    public function checkout(Request $request, PosCheckoutService $checkoutService, OwnerPinGuard $pinGuard): RedirectResponse
    {
        /** @var array{warehouse_id: string, customer_id?: string|null, order_type: string, porter_fee_minor?: int, owner_pin?: string|null, items: list<array{product_variant_id?: string|null, product_pack_tier_id?: string|null, uom_type: string, qty_packs: int, negotiated_unit_price_minor?: int|null}>, payments: list<array{payment_method: string, amount_minor: int, reference_no?: string|null}>} $validated */
        $validated = $request->validate([
            'warehouse_id' => ['required', 'uuid'],
            'customer_id' => ['nullable', 'uuid'],
            'order_type' => ['required', 'in:pos_retail,wholesale_pasar,pre_order,consignment'],
            'porter_fee_minor' => ['nullable', 'integer', 'min:0'],
            'owner_pin' => ['nullable', 'digits:6'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['nullable', 'uuid'],
            'items.*.product_pack_tier_id' => ['nullable', 'uuid'],
            'items.*.uom_type' => ['required', 'in:pcs,seri,lusin,kodi,bal'],
            'items.*.qty_packs' => ['required', 'integer', 'min:1'],
            'items.*.negotiated_unit_price_minor' => ['nullable', 'integer', 'min:0'],
            'payments' => ['required', 'array', 'min:1'],
            'payments.*.payment_method' => ['required', 'in:cash,qris,bank_transfer,tempo_kasbon'],
            'payments.*.amount_minor' => ['required', 'integer', 'min:0'],
            'payments.*.reference_no' => ['nullable', 'string', 'max:96'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;
        $warehouse = Warehouse::query()->findOrFail($validated['warehouse_id']);
        $customer = ! empty($validated['customer_id']) ? Customer::query()->findOrFail($validated['customer_id']) : null;

        $ownerPinApproved = false;
        if (! empty($validated['owner_pin'])) {
            $pinCheck = $pinGuard->verify($user, (string) $validated['owner_pin'], $request->ip());
            if (! $pinCheck['ok']) {
                return back()->withErrors(['owner_pin' => $pinCheck['message']]);
            }
            $ownerPinApproved = true;
        }

        $order = $checkoutService->checkout(
            organizationId: $orgId,
            warehouse: $warehouse,
            items: $validated['items'],
            payments: $validated['payments'],
            orderType: $validated['order_type'],
            customer: $customer,
            porterFeeMinor: (int) ($validated['porter_fee_minor'] ?? 0),
            ownerPinApproved: $ownerPinApproved,
            cashierId: $user->id,
        );

        return back()->with('success', "Nota #{$order->order_number} berhasil tersimpan (Total Rp ".number_format($order->grand_total_minor, 0, ',', '.').').');
    }

    public function offlineSync(Request $request, PosCheckoutService $checkoutService): JsonResponse
    {
        /** @var array{client_uuid: string, warehouse_id: string, items: list<array{product_variant_id: string, uom_type: string, qty_packs: int, negotiated_unit_price_minor?: int|null}>, payments: list<array{payment_method: string, amount_minor: int, reference_no?: string|null}>} $validated */
        $validated = $request->validate([
            'client_uuid' => ['required', 'uuid'],
            'warehouse_id' => ['required', 'uuid'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'uuid'],
            'items.*.uom_type' => ['required', 'in:pcs,seri,lusin,kodi,bal'],
            'items.*.qty_packs' => ['required', 'integer', 'min:1'],
            'items.*.negotiated_unit_price_minor' => ['nullable', 'integer', 'min:0'],
            'payments' => ['required', 'array', 'min:1'],
            'payments.*.payment_method' => ['required', 'in:cash,qris,bank_transfer'],
            'payments.*.amount_minor' => ['required', 'integer', 'min:1'],
            'payments.*.reference_no' => ['nullable', 'string', 'max:96'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $warehouse = Warehouse::query()->findOrFail($validated['warehouse_id']);

        $order = $checkoutService->checkout(
            organizationId: (string) $user->organization_id,
            warehouse: $warehouse,
            items: $validated['items'],
            payments: $validated['payments'],
            orderType: 'pos_retail',
            clientUuid: $validated['client_uuid'],
            isOfflineSync: true,
            ownerPinApproved: false,
            cashierId: $user->id,
        );

        return response()->json([
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'client_uuid' => $order->client_uuid,
            'is_offline_sync' => $order->is_offline_sync,
        ], 201);
    }

    public function dailyClosing(Request $request): RedirectResponse
    {
        /** @var array{warehouse_id: string, actual_cash_minor: int, notes?: string|null} $validated */
        $validated = $request->validate([
            'warehouse_id' => ['required', 'uuid'],
            'actual_cash_minor' => ['required', 'integer', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $today = now()->toDateString();

        $expectedCash = (int) SalesPayment::query()
            ->where('payment_method', 'cash')
            ->whereDate('paid_at', $today)
            ->sum('amount_minor');

        $qrisTransfer = (int) SalesPayment::query()
            ->whereIn('payment_method', ['qris', 'bank_transfer'])
            ->whereDate('paid_at', $today)
            ->sum('amount_minor');

        $variance = $validated['actual_cash_minor'] - $expectedCash;

        DailyCashClosing::query()->create([
            'organization_id' => $user->organization_id,
            'warehouse_id' => $validated['warehouse_id'],
            'shift_date' => $today,
            'cashier_id' => $user->id,
            'expected_cash_minor' => $expectedCash,
            'actual_cash_minor' => $validated['actual_cash_minor'],
            'variance_minor' => $variance,
            'qris_transfer_minor' => $qrisTransfer,
            'notes' => $validated['notes'] ?? null,
            'closed_at' => now(),
        ]);

        return back()->with('success', 'Tutup Kasir Harian berhasil dicatat.');
    }
}
