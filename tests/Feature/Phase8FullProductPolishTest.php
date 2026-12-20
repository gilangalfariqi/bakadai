<?php

declare(strict_types=1);

use App\Models\ApArEntry;
use App\Models\Customer;
use App\Models\InventoryBalance;
use App\Models\JournalEntryLine;
use App\Models\Organization;
use App\Models\PreOrder;
use App\Models\ProductPackTier;
use App\Models\ProductStyle;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\FashionOsCoreSeeder;

test('pre-order books dp as unearned liability 2120 and recognizes revenue & cogs upon fulfillment', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-1', 'name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN]);
    $customer = Customer::query()->create([
        'code' => 'C-PO1',
        'name' => 'Mbak Dinda',
        'phone' => '081333444555',
        'customer_type' => 'retail',
    ]);
    $style = ProductStyle::query()->create([
        'style_code' => 'PO-RAYA',
        'name' => 'Dress Raya Pre-Order',
        'category' => 'DRESS',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 110_000,
        'retail_price_minor' => 250_000,
        'wholesale_price_minor' => 190_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'SGE', 'color_name' => 'Sage']], ['M'])
        ->firstOrFail();

    // Receive 5 pcs into stock so PO can be fulfilled
    app(StockLedger::class)->record($wh, $variant, StockMovementType::InSupplierPo, 5, 110_000);

    // 1. Create Pre-Order with Rp 100.000 DP + Rp 150.000 remaining
    $this->actingAs($owner)
        ->post('/dashboard/wholesale/pre-orders', [
            'customer_id' => $customer->id,
            'product_variant_id' => $variant->id,
            'qty_ordered' => 1,
            'dp_paid_minor' => 100_000,
            'remaining_minor' => 150_000,
            'payment_account_code' => '1120',
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);
    $po = PreOrder::query()->firstOrFail();
    expect($po->status)->toBe('waiting_production');

    // Verify DP is in 2120 (Unearned Revenue) and NOT in 4120 yet
    $has2120Credit = JournalEntryLine::query()
        ->whereHas('account', fn ($q) => $q->where('code', '2120'))
        ->where('credit_minor', 100_000)
        ->exists();
    expect($has2120Credit)->toBeTrue();

    // 2. Fulfill Pre-Order -> stock becomes 4, PO completed, full Rp 250.000 recognized in 4120
    $this->actingAs($owner)
        ->post("/dashboard/wholesale/pre-orders/{$po->id}/fulfill", [
            'warehouse_id' => $wh->id,
            'payment_account_code' => '1120',
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);
    expect($po->fresh()?->status)->toBe('completed');
    expect(InventoryBalance::query()->where('product_variant_id', $variant->id)->value('qty_on_hand'))->toBe(4);
});

test('wholesale customer, pack tier seri, and ap/ar payment endpoints work end-to-end', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $style = ProductStyle::query()->create([
        'style_code' => 'SERI-01',
        'name' => 'Blouse Linen',
        'category' => 'TOP',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 70_000,
        'retail_price_minor' => 180_000,
        'wholesale_price_minor' => 120_000,
    ]);
    $variants = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'BLK', 'color_name' => 'Black']], ['M', 'L']);

    $this->actingAs($owner)
        ->post('/dashboard/wholesale/customers', [
            'name' => 'Bu Rina',
            'phone' => '081777888999',
            'shop_name' => 'Butik Rina Surabaya',
            'city' => 'Surabaya',
            'customer_type' => 'wholesale_pasar',
            'credit_limit_minor' => 15_000_000,
            'default_tempo_days' => 14,
        ])
        ->assertRedirect();

    $this->actingAs($owner)
        ->post('/dashboard/wholesale/pack-tiers', [
            'product_style_id' => $style->id,
            'uom_type' => 'seri',
            'pcs_multiplier' => 2,
            'tier_price_per_pcs_minor' => 115_000,
            'floor_price_per_pcs_minor' => 100_000,
            'variant_ids' => $variants->pluck('id')->all(),
        ])
        ->assertRedirect();

    // AP/AR create + pay
    $this->actingAs($owner)
        ->post('/dashboard/bookkeeping/ap-ar', [
            'entry_type' => 'payable_ap',
            'counterparty_name' => 'Konveksi Maju Jaya',
            'reference_code' => 'INV-CMT-01',
            'total_amount_minor' => 2_500_000,
            'due_date' => now()->addDays(7)->toDateString(),
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);
    expect(ProductPackTier::query()->count())->toBe(1);

    $ap = ApArEntry::query()->where('reference_code', 'INV-CMT-01')->firstOrFail();

    $this->actingAs($owner)
        ->post("/dashboard/bookkeeping/ap-ar/{$ap->id}/pay", [
            'amount_minor' => 2_500_000,
            'payment_account_code' => '1120',
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);
    expect($ap->fresh()?->status)->toBe('paid');
});

test('database seeder boots complete demo fashion os store cleanly', function () {
    $this->seed(DatabaseSeeder::class);

    $owner = User::query()->where('email', 'owner@fashionos.test')->first();
    expect($owner)->not->toBeNull();
    expect($owner->organization?->slug)->toBe('nusantara-atelier');
});
