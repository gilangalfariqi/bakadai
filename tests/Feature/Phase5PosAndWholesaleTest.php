<?php

declare(strict_types=1);

use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\InventoryBalance;
use App\Models\KioskRestockRequest;
use App\Models\Organization;
use App\Models\ProductPackTier;
use App\Models\ProductPackTierItem;
use App\Models\ProductStyle;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use App\Modules\Sales\Services\PosCheckoutService;
use App\Modules\Tenancy\TenantContext;
use App\Modules\Wholesale\Services\WholesaleOperationsService;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

test('wholesale seri pack tier enforces floor price pin protection, deducts exact pack items, and splits payments', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-TA', 'name' => 'Kios Tanah Abang', 'type' => Warehouse::TYPE_KIOSK]);
    $style = ProductStyle::query()->create([
        'style_code' => 'GMS-TA01',
        'name' => 'Gamis Crinkle Tanah Abang',
        'category' => 'GAMIS',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 80_000,
        'retail_price_minor' => 150_000,
        'wholesale_price_minor' => 110_000,
    ]);

    $variants = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'SGE', 'color_name' => 'Sage']], ['M', 'L']);
    $varM = $variants->firstWhere('size_code', 'M');
    $varL = $variants->firstWhere('size_code', 'L');

    $ledger = app(StockLedger::class);
    $ledger->record($wh, $varM, StockMovementType::InSupplierPo, 10, 80_000);
    $ledger->record($wh, $varL, StockMovementType::InSupplierPo, 10, 80_000);

    $seriTier = ProductPackTier::query()->create([
        'product_style_id' => $style->id,
        'uom_type' => 'seri',
        'pcs_multiplier' => 2,
        'min_qty_packs' => 1,
        'tier_price_per_pcs_minor' => 110_000,
        'floor_price_per_pcs_minor' => 100_000,
    ]);

    ProductPackTierItem::query()->create(['product_pack_tier_id' => $seriTier->id, 'product_variant_id' => $varM->id, 'qty_per_pack' => 1]);
    ProductPackTierItem::query()->create(['product_pack_tier_id' => $seriTier->id, 'product_variant_id' => $varL->id, 'qty_per_pack' => 1]);

    $pos = app(PosCheckoutService::class);

    // Negotiating below floor price (95.000 < 100.000) without Owner PIN is blocked!
    expect(fn () => $pos->checkout(
        organizationId: $org->id,
        warehouse: $wh,
        items: [['product_pack_tier_id' => $seriTier->id, 'uom_type' => 'seri', 'qty_packs' => 2, 'negotiated_unit_price_minor' => 95_000]],
        payments: [['payment_method' => 'cash', 'amount_minor' => 380_000]],
        orderType: 'wholesale_pasar',
        ownerPinApproved: false,
    ))->toThrow(ValidationException::class);

    // Approved with Owner PIN + Split Payment (Cash 200k + QRIS 180k = 380k)
    $order = $pos->checkout(
        organizationId: $org->id,
        warehouse: $wh,
        items: [['product_pack_tier_id' => $seriTier->id, 'uom_type' => 'seri', 'qty_packs' => 2, 'negotiated_unit_price_minor' => 95_000]],
        payments: [
            ['payment_method' => 'cash', 'amount_minor' => 200_000],
            ['payment_method' => 'qris', 'amount_minor' => 180_000],
        ],
        orderType: 'wholesale_pasar',
        ownerPinApproved: true,
        cashierId: $owner->id,
    );

    expect($order->grand_total_minor)->toBe(380_000);
    expect($order->payments)->toHaveCount(2);
    expect(InventoryBalance::query()->where('product_variant_id', $varM->id)->value('qty_on_hand'))->toBe(8);
    expect(InventoryBalance::query()->where('product_variant_id', $varL->id)->value('qty_on_hand'))->toBe(8);
});

test('offline pos sync is idempotent by client_uuid and flags negative stock discrepancy review', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-BZ', 'name' => 'Bazaar Booth', 'type' => Warehouse::TYPE_KIOSK]);
    $style = ProductStyle::query()->create([
        'style_code' => 'TOP-01',
        'name' => 'Kaos Linen',
        'category' => 'TOP',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 50_000,
        'retail_price_minor' => 120_000,
        'wholesale_price_minor' => 90_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'WHT', 'color_name' => 'White']], ['M'])
        ->firstOrFail();

    app(StockLedger::class)->record($wh, $variant, StockMovementType::InSupplierPo, 1, 50_000);

    $clientUuid = (string) Str::uuid();
    $payload = [
        'client_uuid' => $clientUuid,
        'warehouse_id' => $wh->id,
        'items' => [['product_variant_id' => $variant->id, 'uom_type' => 'pcs', 'qty_packs' => 3]],
        'payments' => [['payment_method' => 'cash', 'amount_minor' => 360_000]],
    ];

    // First sync succeeds even though stock goes 1 -> -2, flagging needs_discrepancy_review
    $first = $this->actingAs($owner)->postJson('/internal/pos/offline-sync', $payload)->assertCreated();
    $orderId = $first->json('order_id');

    // Retry with exact same client_uuid returns same order_id without double deducting stock
    $second = $this->actingAs($owner)->postJson('/internal/pos/offline-sync', $payload)->assertCreated();
    expect($second->json('order_id'))->toBe($orderId);

    app(TenantContext::class)->set($org->id, $owner->id);
    expect(InventoryBalance::query()->where('product_variant_id', $variant->id)->value('qty_on_hand'))->toBe(-2);
    expect(StockMovement::query()->where('needs_discrepancy_review', true)->count())->toBe(1);
});

test('kasbon fifo partial installment pays oldest invoice first and updates credit account', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-MAIN', 'name' => 'Gudang', 'type' => Warehouse::TYPE_MAIN]);
    $customer = Customer::query()->create([
        'code' => 'CUST-01',
        'name' => 'Haji Rahman',
        'phone' => '081234567890',
        'shop_name' => 'Toko Berkah Makassar',
        'city' => 'Makassar',
        'customer_type' => 'wholesale_pasar',
    ]);
    CustomerCreditAccount::query()->create([
        'customer_id' => $customer->id,
        'credit_limit_minor' => 5_000_000,
        'default_tempo_days' => 14,
    ]);

    $style = ProductStyle::query()->create([
        'style_code' => 'KLM-02',
        'name' => 'Koko Linen',
        'category' => 'KOKO',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 60_000,
        'retail_price_minor' => 150_000,
        'wholesale_price_minor' => 100_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'WHT', 'color_name' => 'White']], ['L'])
        ->firstOrFail();

    app(StockLedger::class)->record($wh, $variant, StockMovementType::InSupplierPo, 50, 60_000);

    $pos = app(PosCheckoutService::class);
    $order1 = $pos->checkout($org->id, $wh, [['product_variant_id' => $variant->id, 'uom_type' => 'pcs', 'qty_packs' => 10]], [['payment_method' => 'tempo_kasbon', 'amount_minor' => 1_000_000]], 'wholesale_pasar', $customer);
    $order2 = $pos->checkout($org->id, $wh, [['product_variant_id' => $variant->id, 'uom_type' => 'pcs', 'qty_packs' => 10]], [['payment_method' => 'tempo_kasbon', 'amount_minor' => 1_000_000]], 'wholesale_pasar', $customer);

    // Transfer Rp 1.300.000 -> FIFO closes order1 (1M) and reduces order2 to 700k
    app(WholesaleOperationsService::class)->payInstallmentFifo($org->id, $customer, 1_300_000, 'bank_transfer', $owner->id);

    $order1->refresh();
    $order2->refresh();
    expect($order1->payment_status)->toBe('paid');
    expect($order1->outstanding_minor)->toBe(0);
    expect($order2->payment_status)->toBe('partial_dp');
    expect($order2->outstanding_minor)->toBe(700_000);

    $credit = CustomerCreditAccount::query()->where('customer_id', $customer->id)->firstOrFail();
    expect($credit->current_outstanding_minor)->toBe(700_000);
});

test('kiosk runner records transit discrepancy and private wholesale catalog hides price until phone verified', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create(['slug' => 'tanah-abang-jaya']);
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $whGudang = Warehouse::query()->create(['code' => 'GDG', 'name' => 'Gudang Atas', 'type' => Warehouse::TYPE_MAIN]);
    $whKios = Warehouse::query()->create(['code' => 'KIOS', 'name' => 'Kios Blok A', 'type' => Warehouse::TYPE_KIOSK]);

    $style = ProductStyle::query()->create([
        'style_code' => 'TUN-99',
        'name' => 'Tunik Rayon',
        'category' => 'TUNIK',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 55_000,
        'retail_price_minor' => 130_000,
        'wholesale_price_minor' => 85_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'BLK', 'color_name' => 'Black']], ['M'])
        ->firstOrFail();

    app(StockLedger::class)->record($whGudang, $variant, StockMovementType::InSupplierPo, 20, 55_000);

    $runner = KioskRestockRequest::query()->create([
        'from_warehouse_id' => $whGudang->id,
        'to_kiosk_id' => $whKios->id,
        'items_json' => [['product_variant_id' => $variant->id, 'qty_requested' => 10, 'qty_dispatched' => 10]],
        'status' => 'on_runner',
    ]);

    // Kiosk only receives 9 of 10 -> discrepancy logged!
    $updated = app(WholesaleOperationsService::class)->receiveRunner($runner, [$variant->id => 9], $owner->id);
    expect($updated->status)->toBe('received_with_discrepancy');
    expect(StockMovement::query()->where('movement_type', StockMovementType::OutTransitDiscrepancy)->count())->toBe(1);

    // Private Wholesale WA Catalog: locked without phone, unlocked with registered customer phone
    Customer::query()->create([
        'code' => 'C-WA',
        'name' => 'Bu Sari',
        'phone' => '081999888777',
        'customer_type' => 'wholesale_pasar',
    ]);

    $this->get('/catalog/wholesale/tanah-abang-jaya')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('is_verified_wholesaler', false)
            ->where('styles.0.wholesale_price_minor', null)
        );

    $this->get('/catalog/wholesale/tanah-abang-jaya?phone=081999888777')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('is_verified_wholesaler', true)
            ->where('styles.0.wholesale_price_minor', 85_000)
        );
});
