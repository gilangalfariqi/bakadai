<?php

declare(strict_types=1);

use App\Models\BundleItem;
use App\Models\InventoryBalance;
use App\Models\Organization;
use App\Models\ProductBundle;
use App\Models\ProductStyle;
use App\Models\SalesChannel;
use App\Models\ShipmentReturnEvidence;
use App\Models\SkuDailyMetric;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Analytics\Jobs\AggregateSkuDailyMetricsJob;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Validation\ValidationException;

test('stock ledger computes global moving average cogs across warehouses and enforces offline conflict policy', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $whMain = Warehouse::query()->create(['code' => 'WH-1', 'name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN, 'is_default' => true]);
    $whKiosk = Warehouse::query()->create(['code' => 'WH-2', 'name' => 'Kios Blok A', 'type' => Warehouse::TYPE_KIOSK]);

    $style = ProductStyle::query()->create([
        'style_code' => 'KLM-01',
        'name' => 'Kemeja Linen',
        'category' => 'KEMEJA',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 80_000,
        'retail_price_minor' => 250_000,
        'wholesale_price_minor' => 180_000,
    ]);

    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'SGE', 'color_name' => 'Sage']], ['L'])
        ->firstOrFail();

    $ledger = app(StockLedger::class);

    // Batch 1: 10 pcs @ 80.000 in Gudang Utama
    $ledger->record($whMain, $variant, StockMovementType::InSupplierPo, 10, 80_000, userId: $owner->id);
    $variant->refresh();
    expect($variant->avg_unit_cost_minor)->toBe(80_000);

    // Batch 2: 10 pcs @ 100.000 in Kios -> Global Moving Avg = (10*80k + 10*100k) / 20 = 90.000
    $ledger->record($whKiosk, $variant, StockMovementType::InSupplierPo, 10, 100_000, userId: $owner->id);
    $variant->refresh();
    expect($variant->avg_unit_cost_minor)->toBe(90_000);

    // Outbound endorse sample uses current moving avg (90.000)
    $endorse = $ledger->record($whMain, $variant, StockMovementType::OutEndorseSample, 2, userId: $owner->id);
    expect($endorse->balance_after)->toBe(8);
    expect($endorse->unit_cost_minor)->toBe(90_000);
    expect($endorse->total_cost_minor)->toBe(180_000);

    // Strict anti-minus rejects normal outbound > 8
    expect(fn () => $ledger->record($whMain, $variant, StockMovementType::OutSaleOnline, 10, userId: $owner->id))
        ->toThrow(ValidationException::class);

    // Offline POS sync conflict policy allows temporary negative + flags discrepancy review
    $offlineMove = $ledger->record(
        warehouse: $whMain,
        variant: $variant,
        type: StockMovementType::OutSalePos,
        quantity: 10,
        userId: $owner->id,
        allowNegativeOnOfflineSync: true,
    );
    expect($offlineMove->balance_after)->toBe(-2);
    expect($offlineMove->needs_discrepancy_review)->toBeTrue();
});

test('stock ledger explodes product bundle into physical variants atomically', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-MAIN', 'name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN]);
    $style = ProductStyle::query()->create([
        'style_code' => 'SET-01',
        'name' => 'Setelan Linen',
        'category' => 'SET',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 70_000,
        'retail_price_minor' => 200_000,
        'wholesale_price_minor' => 150_000,
    ]);

    $variants = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'BLK', 'color_name' => 'Black']], ['M', 'L']);

    $varM = $variants->firstWhere('size_code', 'M');
    $varL = $variants->firstWhere('size_code', 'L');

    $ledger = app(StockLedger::class);
    $ledger->record($wh, $varM, StockMovementType::InSupplierPo, 10, 70_000);
    $ledger->record($wh, $varL, StockMovementType::InSupplierPo, 10, 70_000);

    $bundle = ProductBundle::query()->create([
        'bundle_sku' => 'BND-SET-ML',
        'short_code' => '#BML',
        'name' => 'Paket Hemat M + 2x L',
        'bundle_price_minor' => 520_000,
    ]);

    BundleItem::query()->create(['product_bundle_id' => $bundle->id, 'product_variant_id' => $varM->id, 'qty_per_bundle' => 1]);
    BundleItem::query()->create(['product_bundle_id' => $bundle->id, 'product_variant_id' => $varL->id, 'qty_per_bundle' => 2]);

    $movements = $ledger->recordBundleOutbound($wh, $bundle, 2, StockMovementType::OutSaleOnline);
    expect($movements)->toHaveCount(2);

    $balM = InventoryBalance::query()->where('product_variant_id', $varM->id)->firstOrFail();
    $balL = InventoryBalance::query()->where('product_variant_id', $varL->id)->firstOrFail();

    expect($balM->qty_on_hand)->toBe(8); // 10 - (1 * 2)
    expect($balL->qty_on_hand)->toBe(6); // 10 - (2 * 2)
});

test('analytics horizon job detects abc x fsn, broken size, and frozen cash deadstock', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-MAIN', 'name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN]);
    $style = ProductStyle::query()->create([
        'style_code' => 'DRS-09',
        'name' => 'Dress Rayon Twill',
        'category' => 'DRESS',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 100_000,
        'retail_price_minor' => 250_000,
        'wholesale_price_minor' => 180_000,
    ]);

    $variants = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'MOC', 'color_name' => 'Mocha']], ['S', 'M', 'L', 'XL']);

    $varS = $variants->firstWhere('size_code', 'S');
    $varM = $variants->firstWhere('size_code', 'M');
    $varL = $variants->firstWhere('size_code', 'L');
    $varXL = $variants->firstWhere('size_code', 'XL');

    $ledger = app(StockLedger::class);
    // Core sizes M & L sold out completely; edge sizes S (10) & XL (10) sit unsold -> Broken Size + Deadstock!
    $ledger->record($wh, $varM, StockMovementType::InSupplierPo, 20, 100_000);
    $ledger->record($wh, $varM, StockMovementType::OutSaleOnline, 20);

    $ledger->record($wh, $varL, StockMovementType::InSupplierPo, 15, 100_000);
    $ledger->record($wh, $varL, StockMovementType::OutSaleOnline, 15);

    $ledger->record($wh, $varS, StockMovementType::InSupplierPo, 10, 100_000);
    $ledger->record($wh, $varXL, StockMovementType::InSupplierPo, 10, 100_000);

    // Run via Horizon Job (with SetJobTenantContext)
    app(TenantContext::class)->reset();
    dispatch_sync(new AggregateSkuDailyMetricsJob($org->id, 30));

    app(TenantContext::class)->set($org->id, $owner->id);
    $metricM = SkuDailyMetric::query()->where('product_variant_id', $varM->id)->firstOrFail();
    $metricXL = SkuDailyMetric::query()->where('product_variant_id', $varXL->id)->firstOrFail();

    expect($metricM->abc_class)->toBe('A');
    expect($metricM->fsn_class)->toBe('F');
    expect($metricM->is_broken_size)->toBeTrue();

    expect($metricXL->fsn_class)->toBe('N');
    expect($metricXL->is_broken_size)->toBeTrue();
    expect($metricXL->frozen_cash_minor)->toBe(1_000_000); // 10 pcs * 100.000
});

test('return resi vault records anti-fraud cod return evidence cleanly', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $channel = SalesChannel::query()->create(['channel_type' => 'shopee', 'account_name' => 'Shopee Mall']);

    $this->actingAs($owner)
        ->post('/dashboard/stock/returns-resi', [
            'sales_channel_id' => $channel->id,
            'platform_order_sn' => '261215ORDER999',
            'tracking_number' => 'SPXID00112233',
            'status' => 'returned_damaged',
            'condition_notes' => 'Baju ditukar kain perca, bukti video unboxing tersedia',
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);
    $ev = ShipmentReturnEvidence::query()->where('platform_order_sn', '261215ORDER999')->firstOrFail();
    expect($ev->status)->toBe('returned_damaged');
    expect($ev->inspected_at)->not->toBeNull();
});
