<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\PlatformAdminReportController;
use App\Http\Controllers\AiAndGeo\AiAndGeoController;
use App\Http\Controllers\Analytics\ProductAnalyticsController;
use App\Http\Controllers\Bookkeeping\BookkeepingController;
use App\Http\Controllers\Catalog\StyleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Inventory\StockController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\Production\CmtProductionController;
use App\Http\Controllers\Sales\PosController;
use App\Http\Controllers\Settings\TeamManagementController;
use App\Http\Controllers\Wholesale\CustomerAndPackTierController;
use App\Http\Controllers\Wholesale\PreOrderController;
use App\Http\Controllers\Wholesale\WholesaleController;
use App\Modules\Analytics\Services\HomeStatsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (Request $request, HomeStatsService $homeStats) {
    return Inertia::render('welcome', [
        'platformStats' => $homeStats->build($request->user()),
    ]);
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Onboarding & 1-Click Importer / Demo Sandbox
    Route::get('onboarding/store-profile', [OnboardingController::class, 'show'])->name('onboarding.show');
    Route::post('onboarding/store-profile', [OnboardingController::class, 'store'])->name('onboarding.store');
    Route::post('onboarding/demo-sandbox', [OnboardingController::class, 'activateDemoSandbox'])->name('onboarding.demo');
    Route::post('onboarding/import-marketplace', [OnboardingController::class, 'importMarketplace'])->name('onboarding.import');

    // Catalog, 3D SKU Matrix & Product Bundles
    Route::get('dashboard/styles', [StyleController::class, 'index'])->name('catalog.styles.index');
    Route::post('dashboard/styles', [StyleController::class, 'store'])->name('catalog.styles.store');
    Route::post('dashboard/styles/{style}/matrix', [StyleController::class, 'generateMatrix'])->name('catalog.styles.matrix');
    Route::post('dashboard/bundles', [StyleController::class, 'storeBundle'])->name('catalog.bundles.store');

    // Inventory In/Out, Digital Stock Card & Return Resi Vault
    Route::get('dashboard/stock/in-out', [StockController::class, 'inOutPage'])->name('stock.in-out');
    Route::post('dashboard/stock/in-out', [StockController::class, 'recordMovement'])->middleware('idempotent')->name('stock.in-out.store');
    Route::get('dashboard/stock/balances', [StockController::class, 'balancesPage'])->name('stock.balances');
    Route::get('dashboard/stock/returns-resi', [StockController::class, 'returnsResiPage'])->name('stock.returns-resi');
    Route::post('dashboard/stock/returns-resi', [StockController::class, 'storeReturnEvidence'])->name('stock.returns-resi.store');

    // Deferred Product Analytics (ABC x FSN, Broken Size, Frozen Cash Deadstock)
    Route::get('dashboard/analytics/products', [ProductAnalyticsController::class, 'index'])->name('analytics.products');

    // End-to-End Seller Bookkeeping, Marketplace Settlement, Period Locks & Margin Simulator
    Route::get('dashboard/bookkeeping', [BookkeepingController::class, 'index'])->name('bookkeeping.index');
    Route::post('dashboard/bookkeeping/quick-entry', [BookkeepingController::class, 'quickEntry'])->middleware('idempotent')->name('bookkeeping.quick-entry');
    Route::post('dashboard/bookkeeping/period-locks', [BookkeepingController::class, 'lockPeriod'])->name('bookkeeping.period-locks.store');
    Route::get('dashboard/bookkeeping/settlements', [BookkeepingController::class, 'settlementsPage'])->name('bookkeeping.settlements');
    Route::post('dashboard/bookkeeping/settlements', [BookkeepingController::class, 'storeSettlement'])->middleware('idempotent')->name('bookkeeping.settlements.store');
    Route::post('dashboard/bookkeeping/settlements/import', [BookkeepingController::class, 'importSettlementsCsv'])->name('bookkeeping.settlements.import');
    Route::get('dashboard/bookkeeping/export/pnl.csv', [BookkeepingController::class, 'exportPnlCsv'])->name('bookkeeping.export.pnl');
    Route::get('dashboard/bookkeeping/export/journal.csv', [BookkeepingController::class, 'exportJournalCsv'])->name('bookkeeping.export.journal');
    Route::post('dashboard/bookkeeping/ap-ar', [BookkeepingController::class, 'storeApAr'])->name('bookkeeping.ap-ar.store');
    Route::post('dashboard/bookkeeping/ap-ar/{entry}/pay', [BookkeepingController::class, 'payApAr'])->middleware('idempotent')->name('bookkeeping.ap-ar.pay');
    Route::get('dashboard/tools/margin-simulator', [BookkeepingController::class, 'marginSimulator'])->name('tools.margin-simulator');

    // Internal SPA JSON & SVG Endpoints (Session Auth + CSRF)
    Route::get('internal/variants/lookup', [StyleController::class, 'lookup'])->name('internal.variants.lookup');
    Route::get('internal/variants/{variant}/barcode.svg', [StyleController::class, 'barcodeSvg'])->name('internal.variants.barcode');

    // Wave 2 — Boutique POS, Offline Sync & Wholesale Pasar (Tanah Abang Mode)
    Route::get('dashboard/pos', [PosController::class, 'index'])->name('pos.index');
    Route::post('dashboard/pos/checkout', [PosController::class, 'checkout'])->middleware('idempotent')->name('pos.checkout');
    Route::post('dashboard/pos/daily-closing', [PosController::class, 'dailyClosing'])->name('pos.daily-closing');
    Route::post('internal/pos/offline-sync', [PosController::class, 'offlineSync'])->name('internal.pos.offline-sync');

    Route::get('dashboard/wholesale/kasbon', [WholesaleController::class, 'kasbonPage'])->name('wholesale.kasbon');
    Route::post('dashboard/wholesale/kasbon/pay', [WholesaleController::class, 'payKasbon'])->middleware('idempotent')->name('wholesale.kasbon.pay');
    Route::get('dashboard/wholesale/customers', [CustomerAndPackTierController::class, 'index'])->name('wholesale.customers');
    Route::post('dashboard/wholesale/customers', [CustomerAndPackTierController::class, 'storeCustomer'])->name('wholesale.customers.store');
    Route::post('dashboard/wholesale/pack-tiers', [CustomerAndPackTierController::class, 'storePackTier'])->name('wholesale.pack-tiers.store');
    Route::get('dashboard/wholesale/pre-orders', [PreOrderController::class, 'index'])->name('wholesale.pre-orders');
    Route::post('dashboard/wholesale/pre-orders', [PreOrderController::class, 'store'])->middleware('idempotent')->name('wholesale.pre-orders.store');
    Route::post('dashboard/wholesale/pre-orders/{preOrder}/fulfill', [PreOrderController::class, 'fulfill'])->middleware('idempotent')->name('wholesale.pre-orders.fulfill');
    Route::get('dashboard/wholesale/cargo-labels', [WholesaleController::class, 'cargoLabelsPage'])->name('wholesale.cargo-labels');
    Route::post('dashboard/wholesale/cargo-labels', [WholesaleController::class, 'storeCargoDispatch'])->name('wholesale.cargo-labels.store');
    Route::get('dashboard/kiosk-runner', [WholesaleController::class, 'runnerPage'])->name('wholesale.runner');
    Route::post('dashboard/kiosk-runner', [WholesaleController::class, 'storeRunner'])->name('wholesale.runner.store');
    Route::post('dashboard/kiosk-runner/{restockRequest}/receive', [WholesaleController::class, 'receiveRunner'])->name('wholesale.runner.receive');

    // Wave 3 — Garment CMT Production (Pennant garment-manufacturing)
    Route::get('dashboard/production', [CmtProductionController::class, 'index'])->name('production.index');
    Route::post('dashboard/production/orders', [CmtProductionController::class, 'storeOrder'])->name('production.orders.store');
    Route::post('dashboard/production/rolls', [CmtProductionController::class, 'storeRoll'])->name('production.rolls.store');
    Route::post('dashboard/production/orders/{productionOrder}/issue-rolls', [CmtProductionController::class, 'issueRolls'])->name('production.orders.issue-rolls');
    Route::post('dashboard/production/orders/{productionOrder}/record-cutting', [CmtProductionController::class, 'recordCutting'])->name('production.orders.record-cutting');
    Route::post('dashboard/production/orders/{productionOrder}/complete-qc', [CmtProductionController::class, 'completeQc'])->name('production.orders.complete-qc');

    // Wave 3 — Fashion AI Copilot & GEO Visibility (Internal JSON + Dashboard)
    Route::get('dashboard/ai-geo', [AiAndGeoController::class, 'index'])->name('ai-geo.index');
    Route::post('internal/ai/ocr-packing-list', [AiAndGeoController::class, 'ocrPackingList'])->name('internal.ai.ocr');
    Route::post('internal/ai/merchandising-copilot', [AiAndGeoController::class, 'merchandisingCopilot'])->name('internal.ai.merch');
    Route::post('internal/ai/voice-opname-parse', [AiAndGeoController::class, 'voiceOpnameParse'])->name('internal.ai.voice-opname');
    Route::post('internal/geo/audit-fit', [AiAndGeoController::class, 'auditFitFeedback'])->name('internal.geo.audit-fit');

    // Team, 9 FashionRole & Owner 6-Digit PIN Management
    Route::get('dashboard/settings/team', [TeamManagementController::class, 'index'])->name('settings.team.index');
    Route::post('dashboard/settings/team', [TeamManagementController::class, 'storeMember'])->name('settings.team.store');
    Route::post('dashboard/settings/team/{member}/role', [TeamManagementController::class, 'updateRole'])->name('settings.team.role');
    Route::post('dashboard/settings/owner-pin', [TeamManagementController::class, 'updateOwnerPin'])->name('settings.owner-pin.update');
    Route::post('internal/owner-pin/verify', [TeamManagementController::class, 'verifyOwnerPin'])
        ->middleware('owner.pin')
        ->name('internal.owner-pin.verify');
});

// Platform Admin Read-Only Analytics & Cross-Account Deep-Dive Reports
Route::middleware(['auth', 'verified', 'platform.admin'])->prefix('admin/reports')->name('admin.reports.')->group(function () {
    Route::get('/', [PlatformAdminReportController::class, 'index'])->name('index');
    Route::get('/organizations/{organization}', [PlatformAdminReportController::class, 'show'])->name('show');
    Route::get('/organizations/{organization}/export.csv', [PlatformAdminReportController::class, 'exportOrganizationCsv'])->name('export');
});

// Public / Private Wholesale WA Catalog & Public QR Digital Garment Passport
Route::get('catalog/wholesale/{slug}', [WholesaleController::class, 'privateCatalog'])->name('public.wholesale-catalog');
Route::get('passport/{code}', [AiAndGeoController::class, 'publicPassport'])->name('public.passport');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
