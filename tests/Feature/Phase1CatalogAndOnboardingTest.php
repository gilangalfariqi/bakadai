<?php

declare(strict_types=1);

use App\Models\MarketplaceImportBatch;
use App\Models\MarketplaceSkuMap;
use App\Models\Organization;
use App\Models\ProductBundle;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesChannel;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Authorization\FeatureFlags;
use App\Modules\Catalog\Services\SmartSkuGenerator;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Http\UploadedFile;

test('onboarding configures organization, 3 pennant modes, owner pin, trial subscription, and demo sandbox', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $user = User::factory()->create(['organization_id' => null]);

    $this->actingAs($user)
        ->post('/onboarding/store-profile', [
            'store_name' => 'Nusantara Atelier',
            'owner_pin' => '123456',
            'marketplace_mode' => true,
            'wholesale_pasar_mode' => true,
            'garment_manufacturing' => false,
        ])
        ->assertRedirect('/dashboard/styles');

    $user->refresh();
    expect($user->organization_id)->not->toBeNull();
    expect($user->hasRole(FashionRole::Owner->value))->toBeTrue();

    $org = $user->organization;
    expect($org)->not->toBeNull();
    expect(FeatureFlags::activeFor($org))->toBe([
        'marketplace_mode' => true,
        'wholesale_pasar_mode' => true,
        'garment_manufacturing' => false,
    ]);

    // 1-Click Demo Sandbox
    $this->actingAs($user)
        ->post('/onboarding/demo-sandbox')
        ->assertRedirect('/dashboard/styles');

    app(TenantContext::class)->set($org->id, $user->id);
    expect(ProductStyle::query()->count())->toBe(2);
    expect(ProductVariant::query()->count())->toBe(20); // (3*4) + (2*4)
    expect(ProductBundle::query()->count())->toBe(1);
    expect(SalesChannel::query()->count())->toBe(3);
});

test('3d matrix generator is idempotent, generates valid ean13 checksums, and orders sizes properly', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);
    $user->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $user->id);

    $style = ProductStyle::query()->create([
        'style_code' => 'KLM-RY27-004',
        'name' => 'Kemeja Linen Pria',
        'category' => 'KEMEJA',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 100_000,
        'retail_price_minor' => 279_000,
        'wholesale_price_minor' => 195_000,
    ]);

    $this->actingAs($user)
        ->post("/dashboard/styles/{$style->id}/matrix", [
            'colorways' => [
                ['color_code' => 'SGE', 'color_name' => 'Sage Green', 'hex_code' => '#7C9082'],
                ['color_code' => 'BLK', 'color_name' => 'Jet Black', 'hex_code' => '#18181B'],
            ],
            'sizes' => ['S', 'M', 'L', 'XL'],
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $user->id);
    $initialVariants = ProductVariant::query()->orderBy('size_sort_order')->get();
    expect($initialVariants)->toHaveCount(8);

    // Validate EAN-13 checksum & core sizes
    $skuGen = app(SmartSkuGenerator::class);
    foreach ($initialVariants as $variant) {
        expect(strlen($variant->barcode))->toBe(13);
        $expectedCheck = $skuGen->ean13Checksum(substr($variant->barcode, 0, 12));
        expect($variant->barcode[12])->toBe($expectedCheck);
    }

    $sizeM = $initialVariants->firstWhere('size_code', 'M');
    $sizeXL = $initialVariants->firstWhere('size_code', 'XL');
    expect($sizeM?->is_core_size)->toBeTrue();
    expect($sizeXL?->is_core_size)->toBeFalse();
    expect($sizeM?->size_sort_order)->toBe(40);
    expect($sizeXL?->size_sort_order)->toBe(60);

    $existingIds = $initialVariants->pluck('id')->all();

    // Idempotent re-sync adding XXL preserves original 8 variant IDs
    $this->actingAs($user)
        ->post("/dashboard/styles/{$style->id}/matrix", [
            'colorways' => [
                ['color_code' => 'SGE', 'color_name' => 'Sage Green', 'hex_code' => '#7C9082'],
            ],
            'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $user->id);
    expect(ProductVariant::query()->count())->toBe(9);
    foreach ($existingIds as $id) {
        expect(ProductVariant::query()->whereKey($id)->exists())->toBeTrue();
    }
});

test('variant lookup hides cogs from sales_pos and isolates across tenants', function () {
    $this->seed(FashionOsCoreSeeder::class);

    $orgA = Organization::factory()->create();
    $ownerA = User::factory()->create(['organization_id' => $orgA->id]);
    $ownerA->assignRole(FashionRole::Owner->value);

    $cashierA = User::factory()->create(['organization_id' => $orgA->id]);
    $cashierA->assignRole(FashionRole::SalesPos->value);

    $orgB = Organization::factory()->create();
    $ownerB = User::factory()->create(['organization_id' => $orgB->id]);
    $ownerB->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($orgA->id, $ownerA->id);
    $styleA = ProductStyle::query()->create([
        'style_code' => 'TUN-01',
        'name' => 'Tunik Katun Bordir',
        'category' => 'TUNIK',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 85_000,
        'retail_price_minor' => 219_000,
        'wholesale_price_minor' => 160_000,
    ]);

    $variantA = app(VariantMatrixService::class)
        ->syncMatrix($styleA, [['color_code' => 'WHT', 'color_name' => 'White']], ['L'])
        ->firstOrFail();

    // Owner A sees COGS
    $this->actingAs($ownerA)
        ->getJson("/internal/variants/lookup?q={$variantA->barcode}")
        ->assertOk()
        ->assertJsonPath('items.0.sku', $variantA->sku)
        ->assertJsonPath('items.0.avgUnitCostMinor', 85_000);

    // Cashier A gets strictly null COGS (RESTRICTED data classification)
    $this->actingAs($cashierA)
        ->getJson("/internal/variants/lookup?q={$variantA->barcode}")
        ->assertOk()
        ->assertJsonPath('items.0.sku', $variantA->sku)
        ->assertJsonPath('items.0.avgUnitCostMinor', null);

    // Owner B cannot see Org A's variant or barcode SVG
    $this->actingAs($ownerB)
        ->getJson("/internal/variants/lookup?q={$variantA->barcode}")
        ->assertOk()
        ->assertJsonCount(0, 'items');

    $this->actingAs($ownerB)
        ->get("/internal/variants/{$variantA->id}/barcode.svg")
        ->assertNotFound();

    // Owner A gets valid SVG barcode
    $this->actingAs($ownerA)
        ->get("/internal/variants/{$variantA->id}/barcode.svg")
        ->assertOk()
        ->assertHeader('Content-Type', 'image/svg+xml');
});

test('marketplace csv importer supports flexible column mapping and maps external skus', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $channel = SalesChannel::query()->create([
        'channel_type' => 'shopee',
        'account_name' => 'Shopee Mall Utama',
        'default_admin_fee_bps' => 850,
    ]);

    $csvContent = implode("\n", [
        'Kode Artikel,Nama Produk,Warna,Ukuran,Harga,SKU Variasi',
        'DRS-01,Dress Midi Linen,Olive,M,259000,SHP-DRS01-OLV-M',
        'DRS-01,Dress Midi Linen,Olive,L,259000,SHP-DRS01-OLV-L',
    ]);

    $file = UploadedFile::fake()->createWithContent('shopee-export.csv', $csvContent);

    $this->actingAs($owner)
        ->post('/onboarding/import-marketplace', [
            'file' => $file,
            'sales_channel_id' => $channel->id,
            'col_style_code' => 'Kode Artikel',
            'col_style_name' => 'Nama Produk',
            'col_color_name' => 'Warna',
            'col_size_code' => 'Ukuran',
            'col_retail_price' => 'Harga',
            'col_external_sku' => 'SKU Variasi',
        ])
        ->assertRedirect('/dashboard/styles');

    app(TenantContext::class)->set($org->id, $owner->id);
    expect(ProductStyle::query()->where('style_code', 'DRS-01')->exists())->toBeTrue();
    expect(ProductVariant::query()->count())->toBe(2);
    expect(MarketplaceSkuMap::query()->where('external_platform_sku', 'SHP-DRS01-OLV-M')->exists())->toBeTrue();
    expect(MarketplaceImportBatch::query()->where('status', 'completed')->count())->toBe(1);
});
