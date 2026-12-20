<?php

declare(strict_types=1);

namespace App\Http\Controllers\Wholesale;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\ProductPackTier;
use App\Models\ProductPackTierItem;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class CustomerAndPackTierController extends Controller
{
    public function index(): Response
    {
        $customers = Customer::query()
            ->with('creditAccount')
            ->latest()
            ->get()
            ->map(fn (Customer $c): array => [
                'id' => $c->id,
                'code' => $c->code,
                'name' => $c->name,
                'phone' => $c->phone,
                'shop_name' => $c->shop_name,
                'city' => $c->city,
                'customer_type' => $c->customer_type,
                'credit_limit_minor' => $c->creditAccount->credit_limit_minor ?? 0,
                'default_tempo_days' => $c->creditAccount->default_tempo_days ?? 14,
                'current_outstanding_minor' => $c->creditAccount->current_outstanding_minor ?? 0,
            ]);

        $packTiers = ProductPackTier::query()
            ->with(['style', 'items.variant'])
            ->latest()
            ->get()
            ->map(fn (ProductPackTier $t): array => [
                'id' => $t->id,
                'style_name' => $t->style->name ?? '-',
                'uom_type' => $t->uom_type,
                'pcs_multiplier' => $t->pcs_multiplier,
                'tier_price_per_pcs_minor' => $t->tier_price_per_pcs_minor,
                'floor_price_per_pcs_minor' => $t->floor_price_per_pcs_minor,
                'items' => $t->items->map(fn (ProductPackTierItem $i): array => [
                    'sku' => $i->variant->sku,
                    'size_code' => $i->variant->size_code,
                    'qty_per_pack' => $i->qty_per_pack,
                ])->values()->all(),
            ]);

        $styles = ProductStyle::query()->with('variants.colorway')->get()->map(fn (ProductStyle $s): array => [
            'id' => $s->id,
            'name' => "{$s->style_code} — {$s->name}",
            'variants' => $s->variants->map(fn (ProductVariant $v): array => [
                'id' => $v->id,
                'label' => "{$v->sku} ({$v->colorway->color_name}/{$v->size_code})",
            ])->values()->all(),
        ]);

        return Inertia::render('wholesale/customers', [
            'customers' => $customers,
            'packTiers' => $packTiers,
            'styles' => $styles,
        ]);
    }

    public function storeCustomer(Request $request): RedirectResponse
    {
        /** @var array{name: string, phone: string, shop_name?: string|null, city?: string|null, customer_type: string, credit_limit_minor: int, default_tempo_days: int} $validated */
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'phone' => ['required', 'string', 'max:32'],
            'shop_name' => ['nullable', 'string', 'max:160'],
            'city' => ['nullable', 'string', 'max:120'],
            'customer_type' => ['required', 'in:retail,reseller,wholesale_pasar'],
            'credit_limit_minor' => ['required', 'integer', 'min:0'],
            'default_tempo_days' => ['required', 'integer', 'min:1', 'max:90'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;

        DB::transaction(function () use ($orgId, $validated): void {
            $customer = Customer::query()->create([
                'organization_id' => $orgId,
                'code' => 'CUST-'.Str::upper(Str::random(5)),
                'name' => $validated['name'],
                'phone' => trim($validated['phone']),
                'shop_name' => $validated['shop_name'] ?? null,
                'city' => $validated['city'] ?? null,
                'customer_type' => $validated['customer_type'],
                'is_active' => true,
            ]);

            CustomerCreditAccount::query()->create([
                'organization_id' => $orgId,
                'customer_id' => $customer->id,
                'credit_limit_minor' => $validated['credit_limit_minor'],
                'default_tempo_days' => $validated['default_tempo_days'],
                'current_outstanding_minor' => 0,
                'overdue_amount_minor' => 0,
            ]);
        });

        return back()->with('success', "Pelanggan langganan {$validated['name']} berhasil didaftarkan.");
    }

    public function storePackTier(Request $request): RedirectResponse
    {
        /** @var array{product_style_id: string, uom_type: string, pcs_multiplier: int, tier_price_per_pcs_minor: int, floor_price_per_pcs_minor: int, variant_ids: list<string>} $validated */
        $validated = $request->validate([
            'product_style_id' => ['required', 'uuid'],
            'uom_type' => ['required', 'in:pcs,seri,lusin,kodi,bal'],
            'pcs_multiplier' => ['required', 'integer', 'min:1'],
            'tier_price_per_pcs_minor' => ['required', 'integer', 'min:0'],
            'floor_price_per_pcs_minor' => ['required', 'integer', 'min:0'],
            'variant_ids' => ['required', 'array', 'min:1'],
            'variant_ids.*' => ['required', 'uuid'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;

        DB::transaction(function () use ($orgId, $validated): void {
            $tier = ProductPackTier::query()->updateOrCreate(
                [
                    'organization_id' => $orgId,
                    'product_style_id' => $validated['product_style_id'],
                    'uom_type' => $validated['uom_type'],
                ],
                [
                    'pcs_multiplier' => $validated['pcs_multiplier'],
                    'min_qty_packs' => 1,
                    'tier_price_per_pcs_minor' => $validated['tier_price_per_pcs_minor'],
                    'floor_price_per_pcs_minor' => $validated['floor_price_per_pcs_minor'],
                ]
            );

            ProductPackTierItem::query()->where('product_pack_tier_id', $tier->id)->delete();

            foreach ($validated['variant_ids'] as $vid) {
                ProductPackTierItem::query()->create([
                    'organization_id' => $orgId,
                    'product_pack_tier_id' => $tier->id,
                    'product_variant_id' => $vid,
                    'qty_per_pack' => 1,
                ]);
            }
        });

        return back()->with('success', "Aturan satuan {$validated['uom_type']} + Floor Price berhasil disimpan.");
    }
}
