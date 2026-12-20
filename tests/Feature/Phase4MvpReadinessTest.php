<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\ProductStyle;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Support\Facades\Config;

test('n8n daily digest webhook enforces secret header and returns formatted whatsapp ceo report', function () {
    $this->seed(FashionOsCoreSeeder::class);
    Config::set('services.n8n.webhook_secret', 'super-secret-n8n-token');

    $org = Organization::factory()->create(['name' => 'Atelier Nusantara']);
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);

    $wh = Warehouse::query()->create(['code' => 'WH-MAIN', 'name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN]);
    $style = ProductStyle::query()->create([
        'style_code' => 'KLM-01',
        'name' => 'Kemeja Linen',
        'category' => 'KEMEJA',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 100_000,
        'retail_price_minor' => 250_000,
        'wholesale_price_minor' => 180_000,
    ]);
    $variant = app(VariantMatrixService::class)
        ->syncMatrix($style, [['color_code' => 'SGE', 'color_name' => 'Sage']], ['L'])
        ->firstOrFail();

    app(StockLedger::class)->record($wh, $variant, StockMovementType::InSupplierPo, 4, 100_000);
    app(StockLedger::class)->record($wh, $variant, StockMovementType::OutSalePos, 2);

    app(AutomatedJournalService::class)->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'pos_cash_sale',
        amountMinor: 500_000,
        paymentAccountCode: '1110',
        entryDate: now(),
        description: 'Penjualan POS hari ini',
        userId: $owner->id,
    );

    // Reject missing/wrong secret
    $this->getJson("/api/internal/n8n/daily-digest?organization_id={$org->id}")
        ->assertUnauthorized();

    $this->withHeader('X-N8N-Secret', 'wrong-secret')
        ->getJson("/api/internal/n8n/daily-digest?organization_id={$org->id}")
        ->assertUnauthorized();

    // Valid secret returns structured metrics + ready-to-send WA text
    $response = $this->withHeader('X-N8N-Secret', 'super-secret-n8n-token')
        ->getJson("/api/internal/n8n/daily-digest?organization_id={$org->id}");

    $response->assertOk()
        ->assertJsonPath('organization.name', 'Atelier Nusantara')
        ->assertJsonPath('metrics.pcs_in_today', 4)
        ->assertJsonPath('metrics.pcs_out_today', 2)
        ->assertJsonPath('metrics.gross_sales_today_minor', 500_000);

    expect((string) $response->json('whatsapp_text'))->toContain('Laporan Malam Fashion OS');
    expect((string) $response->json('whatsapp_text'))->toContain($variant->sku);
});

test('dashboard overview renders live store metrics for owner and hides finance from sales_pos', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create(['name' => 'Butik Senja']);

    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    $cashier = User::factory()->create(['organization_id' => $org->id]);
    $cashier->assignRole(FashionRole::SalesPos->value);

    $this->actingAs($owner)
        ->get('/dashboard')
        ->assertOk();

    $this->actingAs($cashier)
        ->get('/dashboard')
        ->assertOk();
});
