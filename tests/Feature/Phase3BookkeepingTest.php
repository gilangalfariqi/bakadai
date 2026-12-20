<?php

declare(strict_types=1);

use App\Models\AccountingPeriodLock;
use App\Models\Organization;
use App\Models\SalesChannel;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Bookkeeping\Services\FinancialReportService;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

test('automated journal enforces strict balance, absorbs small rounding variance into 6990, and respects period lock', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $journalService = app(AutomatedJournalService::class);

    // Unbalanced by Rp 100 throws ValidationException
    expect(fn () => $journalService->post(
        organizationId: $org->id,
        entryDate: Carbon::parse('2026-12-10'),
        description: 'Unbalanced entry',
        lines: [
            ['account_code' => '1120', 'debit_minor' => 100_000],
            ['account_code' => '4110', 'credit_minor' => 99_900],
        ],
    ))->toThrow(ValidationException::class);

    // Small rounding variance (Rp 3) absorbed automatically into 6990
    $entry = $journalService->post(
        organizationId: $org->id,
        entryDate: Carbon::parse('2026-12-10'),
        description: 'CMT rounding adjustment',
        lines: [
            ['account_code' => '1143', 'debit_minor' => 100_003],
            ['account_code' => '1142', 'credit_minor' => 100_000],
        ],
        allowSmallRoundingVariance: true,
    );

    expect($entry->lines->sum('debit_minor'))->toBe(100_003);
    expect($entry->lines->sum('credit_minor'))->toBe(100_003);
    expect($entry->lines->contains(fn ($l) => $l->account->code === '6990' && $l->credit_minor === 3))->toBeTrue();

    // Lock period until 2026-11-30 blocks backdated entry
    AccountingPeriodLock::query()->create([
        'organization_id' => $org->id,
        'locked_until_date' => '2026-11-30',
        'locked_by' => $owner->id,
    ]);

    expect(fn () => $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'ads_expense',
        amountMinor: 500_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-11-15'),
        description: 'Backdated ads',
        userId: $owner->id,
    ))->toThrow(ValidationException::class);
});

test('marketplace settlement reconciles fees, prevents double counting, and calculates true net profit & umkm tax', function () {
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

    $journalService = app(AutomatedJournalService::class);

    // Record marketplace settlement: Gross 600.000.000 (to test UMKM 500M threshold!)
    $settlement = $journalService->recordMarketplaceSettlement(
        organizationId: $org->id,
        channel: $channel,
        platformOrderSn: '261215SHP001',
        settlementDate: Carbon::parse('2026-12-12'),
        grossSalesMinor: 600_000_000,
        sellerVoucherMinor: 10_000_000,
        platformAdminFeeMinor: 50_000_000,
        affiliateCommissionMinor: 20_000_000,
        shippingDiffMinor: 0,
        userId: $owner->id,
    );

    expect($settlement->net_payout_minor)->toBe(520_000_000);

    // Anti-double counting rejects duplicate platform_order_sn
    expect(fn () => $journalService->recordMarketplaceSettlement(
        organizationId: $org->id,
        channel: $channel,
        platformOrderSn: '261215SHP001',
        settlementDate: Carbon::parse('2026-12-12'),
        grossSalesMinor: 600_000_000,
        sellerVoucherMinor: 0,
        platformAdminFeeMinor: 0,
        affiliateCommissionMinor: 0,
        shippingDiffMinor: 0,
        userId: $owner->id,
    ))->toThrow(ValidationException::class);

    // Record Ads Expense Rp 40.000.000
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'ads_expense',
        amountMinor: 40_000_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-12-13'),
        description: 'Shopee & TikTok Ads Desember',
        userId: $owner->id,
    );

    $reportService = app(FinancialReportService::class);
    $summaryIndividual = $reportService->buildDashboardSummary(
        $org->id,
        Carbon::parse('2026-12-01'),
        Carbon::parse('2026-12-31'),
        'individual',
    );

    // Net Profit = 600M - 10M (voucher) - 50M (admin) - 20M (affiliate) - 40M (ads) = 480M
    expect($summaryIndividual['income_statement']['net_profit_minor'])->toBe(480_000_000);
    // Cash & Bank = 520M (payout) - 40M (ads) = 480M
    expect($summaryIndividual['balance_sheet']['cash_and_bank_minor'])->toBe(480_000_000);

    // PP 55 UMKM Tax 0.5%: WP Orang Pribadi (600M - 500M exemption) * 0.5% = Rp 500.000
    expect($summaryIndividual['umkm_tax']['estimated_tax_minor'])->toBe(500_000);

    // WP Badan (no 500M exemption): 600M * 0.5% = Rp 3.000.000
    $corporateTax = $reportService->calculateUmkmTax($org->id, 2026, 'corporate');
    expect($corporateTax['estimated_tax_minor'])->toBe(3_000_000);

    // Anti-Boncos Margin Simulator
    $boncos = $reportService->simulateMargin(
        listPriceMinor: 150_000,
        discountPct: 30,
        sellerVoucherMinor: 10_000,
        cogsMinor: 85_000,
        packingCostMinor: 5_000,
        platformAdminPct: 10,
        affiliatePct: 5,
        adsAllocationPct: 15,
    );
    expect($boncos['is_boncos'])->toBeTrue();
    expect($boncos['break_even_price_minor'])->toBeGreaterThan(140_000);
});

test('bookkeeping dashboard and csv export block sales_pos and allow owner', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();

    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    $cashier = User::factory()->create(['organization_id' => $org->id]);
    $cashier->assignRole(FashionRole::SalesPos->value);

    $this->actingAs($cashier)->get('/dashboard/bookkeeping')->assertForbidden();
    $this->actingAs($cashier)->get('/dashboard/bookkeeping/export/pnl.csv')->assertForbidden();

    $this->actingAs($owner)->get('/dashboard/bookkeeping')->assertOk();
    $this->actingAs($owner)
        ->get('/dashboard/bookkeeping/export/pnl.csv')
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

    $this->actingAs($cashier)->get('/dashboard/bookkeeping/export/journal.csv')->assertForbidden();
    $this->actingAs($owner)
        ->get('/dashboard/bookkeeping/export/journal.csv')
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
});

test('offline and online seller bookkeeping actions compute channel breakdown, cash drawer vs bank split, and bulk csv settlement import', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $org = Organization::factory()->create();
    $owner = User::factory()->create(['organization_id' => $org->id]);
    $owner->assignRole(FashionRole::Owner->value);

    app(TenantContext::class)->set($org->id, $owner->id);
    $channel = SalesChannel::query()->create([
        'channel_type' => 'tiktok',
        'account_name' => 'TikTok Shop Official',
        'default_admin_fee_bps' => 650,
    ]);

    $journalService = app(AutomatedJournalService::class);

    // Offline POS cash sale Rp 2.000.000 into Kas Laci (1110)
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'pos_cash_sale',
        amountMinor: 2_000_000,
        paymentAccountCode: '1110',
        entryDate: Carbon::parse('2026-12-15'),
        description: 'Penjualan POS harian',
        userId: $owner->id,
    );

    // Offline Wholesale cash sale Rp 3.000.000 into Bank (1120)
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'wholesale_cash_sale',
        amountMinor: 3_000_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-12-15'),
        description: 'Penjualan grosir seri reseller',
        userId: $owner->id,
    );

    // Setor tunai Kas Laci (1110) -> Rekening Bank (1120) Rp 1.500.000
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'cash_to_bank_deposit',
        amountMinor: 1_500_000,
        paymentAccountCode: '1110',
        entryDate: Carbon::parse('2026-12-15'),
        description: 'Setor tunai laci sore ke BCA',
        userId: $owner->id,
    );

    // Online endorse & COD RTS expense
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'endorse_expense',
        amountMinor: 300_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-12-15'),
        description: 'Endorse KOL TikTok',
        userId: $owner->id,
    );
    $journalService->recordSimpleSellerAction(
        organizationId: $org->id,
        actionType: 'shipping_rts_expense',
        amountMinor: 100_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-12-15'),
        description: 'Ongkir retur COD RTS',
        userId: $owner->id,
    );

    // Bulk CSV import with 2 valid rows + 1 duplicate row
    $csvContent = implode("\n", [
        'platform_order_sn,settlement_date,gross_sales_minor,seller_voucher_minor,platform_admin_fee_minor,affiliate_commission_minor,shipping_diff_minor',
        'TTK-20261215-01,2026-12-15,5000000,0,300000,200000,0',
        'TTK-20261215-01,2026-12-15,5000000,0,300000,200000,0',
    ]);
    $csvFile = UploadedFile::fake()->createWithContent('settlements.csv', $csvContent);

    $this->actingAs($owner)
        ->post('/dashboard/bookkeeping/settlements/import', [
            'sales_channel_id' => $channel->id,
            'csv_file' => $csvFile,
        ])
        ->assertRedirect();

    app(TenantContext::class)->set($org->id, $owner->id);

    $summary = app(FinancialReportService::class)->buildDashboardSummary(
        $org->id,
        Carbon::parse('2026-12-01'),
        Carbon::parse('2026-12-31'),
    );

    // Offline = 2M (POS) + 3M (Wholesale) = 5M (50%), Online = 5M (50%)
    expect($summary['channel_breakdown']['pos_offline_minor'])->toBe(2_000_000);
    expect($summary['channel_breakdown']['wholesale_offline_minor'])->toBe(3_000_000);
    expect($summary['channel_breakdown']['total_offline_minor'])->toBe(5_000_000);
    expect($summary['channel_breakdown']['online_marketplace_minor'])->toBe(5_000_000);
    expect($summary['channel_breakdown']['offline_share_pct'])->toBe(50.0);
    expect($summary['channel_breakdown']['online_share_pct'])->toBe(50.0);

    // Kas Laci (1110) = 2M - 1.5M = 500k
    expect($summary['cash_flow']['cash_drawer_balance_minor'])->toBe(500_000);
    // Bank (1120) = 3M + 1.5M + 4.5M (net settlement) - 300k (endorse) - 100k (rts) = 8.6M
    expect($summary['cash_flow']['bank_balance_minor'])->toBe(8_600_000);
});
