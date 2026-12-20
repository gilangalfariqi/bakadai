<?php

declare(strict_types=1);

use App\Models\BomLine;
use App\Models\FabricRoll;
use App\Models\InventoryBalance;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\ProductionOrder;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\RawMaterial;
use App\Models\Subscription;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Geo\Services\FashionGeoService;
use App\Modules\Production\Services\CmtProductionService;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Validation\ValidationException;

test('cmt production enforces state machine, detects lot shade & wastage > 5%, and grades A/B into stock ledger', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-FG', 'name' => 'Gudang FG', 'type' => Warehouse::TYPE_MAIN]);
    $style = ProductStyle::query()->create([
        'style_code' => 'KLM-CMT01',
        'name' => 'Kemeja Linen CMT',
        'category' => 'KEMEJA',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 90_000,
        'retail_price_minor' => 289_000,
        'wholesale_price_minor' => 210_000,
    ]);
    $variantL = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'SGE', 'color_name' => 'Sage']], ['L'])
        ->firstOrFail();

    $material = RawMaterial::query()->create([
        'code' => 'FAB-LINEN',
        'name' => 'Linen 40s',
        'category' => 'fabric',
        'uom' => 'yard',
        'unit_cost_minor' => 40_000,
    ]);

    BomLine::query()->create([
        'product_style_id' => $style->id,
        'raw_material_id' => $material->id,
        'consumption_per_pcs_x100' => 150, // 1.50 yard/pcs standard
        'wastage_allowance_bps' => 500,
    ]);

    $roll1 = FabricRoll::query()->create([
        'raw_material_id' => $material->id,
        'roll_number' => 'R-01',
        'lot_dye_batch' => 'LOT-A',
        'initial_length_x100' => 10_000, // 100 yard
        'remaining_length_x100' => 10_000,
        'unit_cost_minor' => 40_000,
    ]);
    $roll2 = FabricRoll::query()->create([
        'raw_material_id' => $material->id,
        'roll_number' => 'R-02',
        'lot_dye_batch' => 'LOT-B', // Different lot!
        'initial_length_x100' => 10_000,
        'remaining_length_x100' => 10_000,
        'unit_cost_minor' => 40_000,
    ]);

    $spk = ProductionOrder::query()->create([
        'spk_number' => 'SPK-2027-001',
        'product_style_id' => $style->id,
        'target_warehouse_id' => $wh->id,
        'status' => 'draft',
        'planned_qty' => 100,
        'cmt_rate_per_pcs_minor' => 30_000,
        'finishing_cost_minor' => 200_000,
    ]);

    $cmt = app(CmtProductionService::class);

    // Illegal state jump (completeQc while draft) fails
    expect(fn () => $cmt->completeQc($spk, [['product_variant_id' => $variantL->id, 'qty_grade_a' => 10, 'qty_grade_b' => 0, 'qty_reject' => 0]]))
        ->toThrow(ValidationException::class);

    // 1. Issue 100 yards from LOT-A + 70 yards from LOT-B = 170 yards -> triggers lot_shade_warning
    $spk = $cmt->issueRolls($spk, [
        ['fabric_roll_id' => $roll1->id, 'issued_length_x100' => 10_000],
        ['fabric_roll_id' => $roll2->id, 'issued_length_x100' => 7_000],
    ], $owner->id);

    expect($spk->status)->toBe('material_issued');
    expect($spk->lot_shade_warning)->toBeTrue();
    expect($spk->material_cost_minor)->toBe(6_800_000); // 170 * 40.000
    expect($roll1->fresh()?->status)->toBe('depleted');

    // 2. Cutting yields 100 pcs (actual 1.70 yd/pcs vs 1.50 yd/pcs BOM = +13.33% wastage -> high_wastage_alert!)
    $spk = $cmt->recordCutting($spk, 100);
    expect($spk->status)->toBe('cutting');
    expect($spk->high_wastage_alert)->toBeTrue();

    // 3. Complete QC: 90 Grade A + 5 Grade B + 5 Reject (total 100 <= 100)
    // Total Cost = 6.800.000 + (100 * 30.000) + 200.000 = 10.000.000 / 95 sellable = 105.263
    $spk = $cmt->completeQc($spk, [[
        'product_variant_id' => $variantL->id,
        'qty_grade_a' => 90,
        'qty_grade_b' => 5,
        'qty_reject' => 5,
        'defect_notes' => '5 noda minyak',
    ]], $owner->id);

    expect($spk->status)->toBe('completed');
    expect($spk->actual_unit_cogs_minor)->toBe(105_263);

    $gradeBVariant = ProductVariant::query()->where('sku', "{$variantL->sku}-GRB")->first();
    expect($gradeBVariant)->not->toBeNull();
    expect(InventoryBalance::query()->where('product_variant_id', $variantL->id)->value('qty_on_hand'))->toBe(90);
    expect(InventoryBalance::query()->where('product_variant_id', $gradeBVariant->id)->value('qty_on_hand'))->toBe(5);
});

test('fashion ai copilot enforces subscription quota and parses indonesian voice opname', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    $plan = Plan::query()->where('code', 'starter')->firstOrFail();
    $plan->update(['monthly_ai_ocr_quota' => 2]);

    app(TenantContext::class)->set($org->id, $owner->id);
    Subscription::query()->create([
        'plan_id' => $plan->id,
        'status' => Subscription::STATUS_ACTIVE,
        'ai_ocr_used_this_month' => 0,
    ]);

    // 1st call: OCR Packing List (heuristic fallback)
    $this->actingAs($owner)
        ->postJson('/internal/ai/ocr-packing-list', [])
        ->assertOk()
        ->assertJsonPath('uom', 'yard');

    // 2nd call: Voice Opname parser
    $this->actingAs($owner)
        ->postJson('/internal/ai/voice-opname-parse', [
            'transcript' => 'Kemeja Linen ukuran M ada 34 pcs, ukuran L ada 28 pcs, ukuran XL lolos 15 pcs tapi ada reject noda oli 2 pcs',
        ])
        ->assertOk()
        ->assertJsonCount(3, 'items')
        ->assertJsonPath('items.0.size_code', 'M')
        ->assertJsonPath('items.0.counted_good_qty', 34)
        ->assertJsonPath('items.2.defect_qty', 2);

    // 3rd call exceeds monthly quota (2) -> 422
    $this->actingAs($owner)
        ->postJson('/internal/ai/ocr-packing-list', [])
        ->assertStatus(422)
        ->assertJsonValidationErrors('ai_quota');
});

test('public qr garment passport hides cogs and fashion geo generates productgroup json-ld & fit alert', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create(['name' => 'Nusantara Atelier']);
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $style = ProductStyle::query()->create([
        'style_code' => 'PAS-01',
        'name' => 'Outer Tenun Ikat',
        'category' => 'OUTER',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 120_000,
        'retail_price_minor' => 389_000,
        'wholesale_price_minor' => 260_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'NVY', 'color_name' => 'Navy']], ['L'])
        ->firstOrFail();

    // Public QR Passport accessible without auth and strictly hides COGS
    $this->get("/passport/{$variant->sku}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('brand_name', 'Nusantara Atelier')
            ->where('sku', $variant->sku)
            ->missing('avg_unit_cost_minor')
            ->missing('base_cost_minor')
        );

    // Fashion GEO ProductGroup JSON-LD & Fit Feedback NLP
    $geo = app(FashionGeoService::class);
    $jsonLd = $geo->generateProductGroupJsonLd($style, 'Nusantara Atelier', 'https://atelier.id');
    expect($jsonLd['@type'])->toBe('ProductGroup');
    expect($jsonLd['variesBy'])->toContain('https://schema.org/size');

    $fit = $geo->classifyFitFeedback([
        'Bahannya bagus tapi agak kekecilan di bahu',
        'Sempit banget, harus upsize',
        'Ukuran pas banget',
    ]);
    expect($fit['runs_small'])->toBe(2);
    expect($fit['size_guide_alert'])->toBeTrue();
});
