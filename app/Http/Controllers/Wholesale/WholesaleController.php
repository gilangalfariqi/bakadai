<?php

declare(strict_types=1);

namespace App\Http\Controllers\Wholesale;

use App\Http\Controllers\Controller;
use App\Models\CargoDispatch;
use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\KioskRestockRequest;
use App\Models\Organization;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesOrder;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Tenancy\TenantContext;
use App\Modules\Wholesale\Services\WholesaleOperationsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class WholesaleController extends Controller
{
    public function kasbonPage(Request $request, WholesaleOperationsService $service): Response
    {
        /** @var User $user */
        $user = $request->user();
        $storeName = $user->organization->name ?? 'Toko Fashion';

        $accounts = CustomerCreditAccount::query()
            ->with('customer')
            ->orderByDesc('current_outstanding_minor')
            ->get()
            ->map(fn (CustomerCreditAccount $acc): array => [
                'id' => $acc->id,
                'customer_id' => $acc->customer_id,
                'customer_name' => $acc->customer->name,
                'shop_name' => $acc->customer->shop_name,
                'phone' => $acc->customer->phone,
                'credit_limit_minor' => $acc->credit_limit_minor,
                'current_outstanding_minor' => $acc->current_outstanding_minor,
                'overdue_amount_minor' => $acc->overdue_amount_minor,
                'wa_statement' => $service->buildStatementOfAccountWhatsapp($acc->customer, $storeName),
            ]);

        return Inertia::render('wholesale/kasbon', [
            'accounts' => $accounts,
        ]);
    }

    public function payKasbon(Request $request, WholesaleOperationsService $service): RedirectResponse
    {
        /** @var array{customer_id: string, amount_minor: int, payment_method: string} $validated */
        $validated = $request->validate([
            'customer_id' => ['required', 'uuid'],
            'amount_minor' => ['required', 'integer', 'min:1'],
            'payment_method' => ['required', 'in:cash,bank_transfer,qris'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $customer = Customer::query()->findOrFail($validated['customer_id']);

        $service->payInstallmentFifo(
            organizationId: (string) $user->organization_id,
            customer: $customer,
            amountMinor: $validated['amount_minor'],
            paymentMethod: $validated['payment_method'],
            userId: $user->id,
        );

        return back()->with('success', "Cicilan kasbon {$customer->name} berhasil dialokasikan secara FIFO.");
    }

    public function cargoLabelsPage(): Response
    {
        $dispatches = CargoDispatch::query()->with('salesOrder')->latest('dispatched_at')->limit(30)->get();
        $orders = SalesOrder::query()->with('customer')->latest('sold_at')->limit(30)->get(['id', 'order_number', 'customer_id', 'grand_total_minor']);

        return Inertia::render('wholesale/cargo-labels', [
            'dispatches' => $dispatches,
            'orders' => $orders,
        ]);
    }

    public function storeCargoDispatch(Request $request, WholesaleOperationsService $service): RedirectResponse
    {
        /** @var array{sales_order_id: string, cargo_provider_name: string, recipient_shop_name: string, destination_city: string, koli_total: int, total_pcs: int, porter_fee_minor: int, porter_charged_to: string, waybill_no?: string|null} $validated */
        $validated = $request->validate([
            'sales_order_id' => ['required', 'uuid'],
            'cargo_provider_name' => ['required', 'string', 'max:120'],
            'recipient_shop_name' => ['required', 'string', 'max:160'],
            'destination_city' => ['required', 'string', 'max:120'],
            'koli_total' => ['required', 'integer', 'min:1'],
            'total_pcs' => ['required', 'integer', 'min:1'],
            'porter_fee_minor' => ['required', 'integer', 'min:0'],
            'porter_charged_to' => ['required', 'in:buyer,store_expense'],
            'waybill_no' => ['nullable', 'string', 'max:96'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $order = SalesOrder::query()->findOrFail($validated['sales_order_id']);

        $service->createCargoDispatch(
            organizationId: (string) $user->organization_id,
            order: $order,
            cargoProviderName: $validated['cargo_provider_name'],
            recipientShopName: $validated['recipient_shop_name'],
            destinationCity: $validated['destination_city'],
            koliTotal: $validated['koli_total'],
            totalPcs: $validated['total_pcs'],
            porterFeeMinor: $validated['porter_fee_minor'],
            porterChargedTo: $validated['porter_charged_to'],
            waybillNo: $validated['waybill_no'] ?? null,
            userId: $user->id,
        );

        return back()->with('success', "Label Karung Kargo ({$validated['koli_total']} Koli) siap dicetak.");
    }

    public function runnerPage(): Response
    {
        $warehouses = Warehouse::query()->where('is_active', true)->get(['id', 'code', 'name', 'type']);
        $variants = ProductVariant::query()
            ->with(['style', 'colorway'])
            ->limit(100)
            ->get()
            ->map(fn ($v): array => [
                'id' => $v->id,
                'label' => "{$v->sku} — {$v->style->name} ({$v->colorway->color_name}/{$v->size_code})",
            ]);
        $requests = KioskRestockRequest::query()
            ->with(['fromWarehouse', 'toKiosk'])
            ->latest()
            ->limit(30)
            ->get();

        return Inertia::render('wholesale/kiosk-runner', [
            'warehouses' => $warehouses,
            'variants' => $variants,
            'requests' => $requests,
        ]);
    }

    public function storeRunner(Request $request): RedirectResponse
    {
        /** @var array{from_warehouse_id: string, to_kiosk_id: string, items: list<array{product_variant_id: string, qty_requested: int}>} $validated */
        $validated = $request->validate([
            'from_warehouse_id' => ['required', 'uuid'],
            'to_kiosk_id' => ['required', 'uuid', 'different:from_warehouse_id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'uuid'],
            'items.*.qty_requested' => ['required', 'integer', 'min:1'],
        ]);

        /** @var User $user */
        $user = $request->user();

        KioskRestockRequest::query()->create([
            'organization_id' => $user->organization_id,
            'from_warehouse_id' => $validated['from_warehouse_id'],
            'to_kiosk_id' => $validated['to_kiosk_id'],
            'requested_by' => $user->id,
            'items_json' => $validated['items'],
            'status' => 'on_runner',
        ]);

        return back()->with('success', 'Permintaan Runner Kios-Gudang berhasil dikirim.');
    }

    public function receiveRunner(
        Request $request,
        KioskRestockRequest $restockRequest,
        WholesaleOperationsService $service,
    ): RedirectResponse {
        /** @var array{received_quantities: array<string, int>} $validated */
        $validated = $request->validate([
            'received_quantities' => ['required', 'array'],
            'received_quantities.*' => ['required', 'integer', 'min:0'],
        ]);

        /** @var User $user */
        $user = $request->user();

        $updated = $service->receiveRunner($restockRequest, $validated['received_quantities'], $user->id);

        $msg = $updated->status === 'received_with_discrepancy'
            ? 'Barang diterima dengan SELISIH (tercatat otomatis di log investigasi transit).'
            : 'Barang Runner berhasil diterima lengkap di Kios.';

        return back()->with('success', $msg);
    }

    /**
     * Private WhatsApp Wholesale Catalog: publicly displays photos/colors/sizes,
     * but strictly HIDES Seri/Kodi wholesale prices until a registered customer's phone is verified!
     */
    public function privateCatalog(Request $request, string $slug, TenantContext $tenantContext): Response
    {
        $phone = trim((string) $request->query('phone', ''));

        $payload = $tenantContext->runAsSystem(function () use ($slug, $phone): array {
            $org = Organization::query()->where('slug', $slug)->firstOrFail();

            $verifiedCustomer = $phone !== ''
                ? Customer::query()
                    ->where('organization_id', $org->id)
                    ->where('phone', $phone)
                    ->where('is_active', true)
                    ->first()
                : null;

            $styles = ProductStyle::query()
                ->where('organization_id', $org->id)
                ->where('status', 'active')
                ->with(['colorways', 'variants'])
                ->get()
                ->map(fn (ProductStyle $s): array => [
                    'id' => $s->id,
                    'style_code' => $s->style_code,
                    'name' => $s->name,
                    'category' => $s->category,
                    'colorways' => $s->colorways->pluck('color_name')->values()->all(),
                    'sizes' => $s->variants->pluck('size_code')->unique()->values()->all(),
                    'wholesale_price_minor' => $verifiedCustomer !== null ? $s->wholesale_price_minor : null,
                ])->values()->all();

            return [
                'store_name' => $org->name,
                'slug' => $org->slug,
                'is_verified_wholesaler' => $verifiedCustomer !== null,
                'customer_name' => $verifiedCustomer?->name,
                'styles' => $styles,
            ];
        });

        return Inertia::render('public/wholesale-catalog', $payload);
    }
}
