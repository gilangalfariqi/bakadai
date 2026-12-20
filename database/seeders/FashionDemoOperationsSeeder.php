<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\ApArEntry;
use App\Models\CargoDispatch;
use App\Models\CmtVendor;
use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\FabricRoll;
use App\Models\KioskRestockRequest;
use App\Models\MarketplaceSettlement;
use App\Models\Organization;
use App\Models\PreOrder;
use App\Models\ProductionOrder;
use App\Models\ProductPackTier;
use App\Models\ProductPackTierItem;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\RawMaterial;
use App\Models\SalesChannel;
use App\Models\SalesOrder;
use App\Models\ShipmentReturnEvidence;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Analytics\Services\InventoryAnalyticsService;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use App\Modules\Sales\Services\PosCheckoutService;
use Illuminate\Database\Seeder;

/**
 * Populates rich, mathematically balanced, realistic Indonesian fashion merchant dummy data
 * across every module (Inbound/Outbound Stock, Broken Size, Deadstock, POS & Wholesale Orders,
 * Kasbon, Pre-Orders, Cargo Koli, Kiosk Runner, Marketplace Settlements, COD Return Vault,
 * End-to-End Double-Entry Bookkeeping, CMT Fabric Rolls & SPK, and ABC x FSN Analytics).
 */
final class FashionDemoOperationsSeeder extends Seeder
{
    public function run(): void
    {
        $org = Organization::query()->where('slug', 'nusantara-atelier')->first();
        $owner = User::query()->where('email', 'owner@fashionos.test')->first();

        if ($org === null || $owner === null) {
            return;
        }

        $orgId = $org->id;

        // Idempotent guard: only seed transactional operational demo data once per org
        if (SalesOrder::query()->where('organization_id', $orgId)->exists()) {
            return;
        }

        $mainWh = Warehouse::query()->where('code', 'WH-MAIN')->firstOrFail();
        $kioskWh = Warehouse::query()->where('code', 'KIOS-A')->firstOrFail();
        $quarantineWh = Warehouse::query()->firstOrCreate(
            ['organization_id' => $orgId, 'code' => 'WH-RET'],
            ['name' => 'Karantina Retur COD', 'type' => Warehouse::TYPE_RETURN_QUARANTINE, 'is_default' => false, 'is_active' => true]
        );

        $stockLedger = app(StockLedger::class);
        $checkoutService = app(PosCheckoutService::class);
        $journalService = app(AutomatedJournalService::class);
        $analyticsService = app(InventoryAnalyticsService::class);

        $styles = ProductStyle::query()->with('variants.colorway')->get();
        $variants = ProductVariant::query()->with(['style', 'colorway'])->get();

        if ($variants->isEmpty()) {
            return;
        }

        // 1. Setoran Modal Awal Owner ke Rekening Bank (1120) agar Neraca & Kas realistis
        $journalService->recordSimpleSellerAction(
            organizationId: $orgId,
            actionType: 'owner_capital_in',
            amountMinor: 85_000_000,
            paymentAccountCode: '1120',
            entryDate: now()->startOfMonth(),
            description: 'Setoran Modal Awal Operasional Nusantara Atelier',
            userId: $owner->id,
        );

        // 2. Barang Masuk Awal (InSupplierPo) ke Gudang Utama & Kios Blok A
        foreach ($variants as $idx => $variant) {
            $baseCost = $variant->style->base_cost_minor;
            $qtyMain = match (true) {
                $idx % 5 === 0 => 18,
                $idx % 3 === 0 => 28,
                default => 35,
            };

            $stockLedger->record(
                warehouse: $mainWh,
                variant: $variant,
                type: StockMovementType::InSupplierPo,
                quantity: $qtyMain,
                unitCostMinor: $baseCost,
                referenceCode: 'PO-SUP-2026-001',
                notes: 'Penerimaan stok awal batch Raya 2027',
                userId: $owner->id,
            );

            if ($idx < 10) {
                $stockLedger->record(
                    warehouse: $kioskWh,
                    variant: $variant,
                    type: StockMovementType::InSupplierPo,
                    quantity: 8,
                    unitCostMinor: $baseCost,
                    referenceCode: 'PO-KIOS-2026-001',
                    notes: 'Stok display Kios Blok A Tanah Abang',
                    userId: $owner->id,
                );
            }
        }

        // 3. Simulasi Endorse Influencer & Retur COD masuk karantina
        $sampleVariant = $variants->first();
        if ($sampleVariant !== null) {
            $stockLedger->record(
                warehouse: $mainWh,
                variant: $sampleVariant,
                type: StockMovementType::OutEndorseSample,
                quantity: 3,
                referenceCode: 'KOL-ENDORSE-01',
                notes: 'Kirim sample katalog & review TikTok KOL',
                userId: $owner->id,
            );
            $stockLedger->record(
                warehouse: $quarantineWh,
                variant: $sampleVariant,
                type: StockMovementType::InCustomerReturn,
                quantity: 1,
                referenceCode: 'RTS-SPX-9921',
                notes: 'Paket COD gagal kirim (RTS), kondisi mulus lolos cek fisik',
                userId: $owner->id,
            );
        }

        // 4. Pelanggan Grosir Pasar + Credit Accounts (Limit Kasbon & Tempo)
        $customersData = [
            ['code' => 'CUST-MKS01', 'name' => 'H. Rahman', 'shop_name' => 'Toko Berkah Busana Makassar', 'city' => 'Makassar', 'phone' => '081244556677', 'limit' => 35_000_000, 'tempo' => 14],
            ['code' => 'CUST-SBY02', 'name' => 'Ibu Rina Kusuma', 'shop_name' => 'Butik Rina PGS Surabaya', 'city' => 'Surabaya', 'phone' => '081355667788', 'limit' => 25_000_000, 'tempo' => 14],
            ['code' => 'CUST-MDN03', 'name' => 'Koh Hendra', 'shop_name' => 'Grosir Cahaya Medan', 'city' => 'Medan', 'phone' => '081166778899', 'limit' => 40_000_000, 'tempo' => 30],
        ];

        $seededCustomers = [];
        foreach ($customersData as $cData) {
            $customer = Customer::query()->firstOrCreate(
                ['organization_id' => $orgId, 'code' => $cData['code']],
                [
                    'name' => $cData['name'],
                    'shop_name' => $cData['shop_name'],
                    'city' => $cData['city'],
                    'phone' => $cData['phone'],
                    'customer_type' => 'wholesale_pasar',
                    'is_active' => true,
                ]
            );

            CustomerCreditAccount::query()->firstOrCreate(
                ['organization_id' => $orgId, 'customer_id' => $customer->id],
                [
                    'credit_limit_minor' => $cData['limit'],
                    'default_tempo_days' => $cData['tempo'],
                    'current_outstanding_minor' => 0,
                    'overdue_amount_minor' => 0,
                ]
            );

            $seededCustomers[] = $customer;
        }

        // 5. Pack Tier Grosir (Seri 4 Pcs & Kodi 20 Pcs) dengan Floor Price
        $firstStyle = $styles->first();
        $seriPackTier = null;
        if ($firstStyle !== null) {
            $seriPackTier = ProductPackTier::query()->firstOrCreate(
                ['organization_id' => $orgId, 'product_style_id' => $firstStyle->id, 'uom_type' => 'seri'],
                [
                    'pcs_multiplier' => 4,
                    'min_qty_packs' => 1,
                    'tier_price_per_pcs_minor' => 205_000,
                    'floor_price_per_pcs_minor' => 185_000,
                ]
            );

            $styleSageVariants = $firstStyle->variants->take(4);
            foreach ($styleSageVariants as $sv) {
                ProductPackTierItem::query()->firstOrCreate(
                    [
                        'organization_id' => $orgId,
                        'product_pack_tier_id' => $seriPackTier->id,
                        'product_variant_id' => $sv->id,
                    ],
                    ['qty_per_pack' => 1]
                );
            }

            ProductPackTier::query()->firstOrCreate(
                ['organization_id' => $orgId, 'product_style_id' => $firstStyle->id, 'uom_type' => 'kodi'],
                [
                    'pcs_multiplier' => 20,
                    'min_qty_packs' => 1,
                    'tier_price_per_pcs_minor' => 190_000,
                    'floor_price_per_pcs_minor' => 175_000,
                ]
            );
        }

        // 6. Transaksi Penjualan Nyata via PosCheckoutService (POS Retail Lunas + Grosir Seri/Tempo)
        $v0 = $variants->get(0);
        $v1 = $variants->get(1);
        $v2 = $variants->get(2);
        $v3 = $variants->get(3);

        if ($v0 !== null && $v1 !== null) {
            // Order 1: Penjualan Kasir POS Lunas (QRIS + Tunai)
            $checkoutService->checkout(
                organizationId: $orgId,
                warehouse: $kioskWh,
                items: [
                    ['product_variant_id' => $v0->id, 'uom_type' => 'pcs', 'qty_packs' => 3, 'negotiated_unit_price_minor' => $v0->style->retail_price_minor],
                    ['product_variant_id' => $v1->id, 'uom_type' => 'pcs', 'qty_packs' => 4, 'negotiated_unit_price_minor' => $v1->style->retail_price_minor],
                ],
                payments: [
                    ['payment_method' => 'qris', 'amount_minor' => 1_200_000, 'reference_no' => 'QRIS-001'],
                    ['payment_method' => 'cash', 'amount_minor' => (3 * $v0->style->retail_price_minor + 4 * $v1->style->retail_price_minor) - 1_200_000],
                ],
                orderType: 'pos_retail',
                cashierId: $owner->id,
            );
        }

        $wholesaleOrder = null;
        if ($seriPackTier !== null && isset($seededCustomers[0])) {
            // Order 2: Penjualan Grosir Pasar (3 Seri = 12 pcs) — DP Transfer + Sisa Kasbon Tempo 14 Hari
            $wholesaleOrder = $checkoutService->checkout(
                organizationId: $orgId,
                warehouse: $mainWh,
                items: [
                    ['product_pack_tier_id' => $seriPackTier->id, 'uom_type' => 'seri', 'qty_packs' => 3],
                ],
                payments: [
                    ['payment_method' => 'bank_transfer', 'amount_minor' => 1_000_000, 'reference_no' => 'TRF-BCA-MKS'],
                    ['payment_method' => 'tempo_kasbon', 'amount_minor' => (3 * 4 * 205_000) - 1_000_000],
                ],
                orderType: 'wholesale_pasar',
                customer: $seededCustomers[0],
                porterFeeMinor: 35_000,
                cashierId: $owner->id,
            );

            // Cetak Label Karung Kargo untuk Order Grosir Makassar
            CargoDispatch::query()->create([
                'organization_id' => $orgId,
                'sales_order_id' => $wholesaleOrder->id,
                'cargo_provider_name' => 'Mex Barlian Cargo',
                'recipient_shop_name' => $seededCustomers[0]->shop_name ?? $seededCustomers[0]->name,
                'destination_city' => 'Makassar',
                'koli_total' => 2,
                'total_pcs' => 12,
                'porter_fee_minor' => 35_000,
                'porter_charged_to' => 'buyer',
                'waybill_no' => 'MEX-2026-88210',
                'dispatched_at' => now()->subHours(3),
            ]);
        }

        if ($v2 !== null && $v3 !== null && isset($seededCustomers[1])) {
            // Order 3: Penjualan Grosir Surabaya Lunas + Buat simulasi fast-moving & low stock
            $checkoutService->checkout(
                organizationId: $orgId,
                warehouse: $mainWh,
                items: [
                    ['product_variant_id' => $v2->id, 'uom_type' => 'pcs', 'qty_packs' => 14, 'negotiated_unit_price_minor' => $v2->style->wholesale_price_minor],
                    ['product_variant_id' => $v3->id, 'uom_type' => 'pcs', 'qty_packs' => 10, 'negotiated_unit_price_minor' => $v3->style->wholesale_price_minor],
                ],
                payments: [
                    ['payment_method' => 'bank_transfer', 'amount_minor' => (14 * $v2->style->wholesale_price_minor) + (10 * $v3->style->wholesale_price_minor), 'reference_no' => 'TRF-SBY-002'],
                ],
                orderType: 'wholesale_pasar',
                customer: $seededCustomers[1],
                cashierId: $owner->id,
            );
        }

        // 7. Pre-Order (PO) & DP Waiting List
        if ($v1 !== null && isset($seededCustomers[2])) {
            PreOrder::query()->create([
                'organization_id' => $orgId,
                'customer_id' => $seededCustomers[2]->id,
                'product_variant_id' => $v1->id,
                'qty_ordered' => 20,
                'dp_paid_minor' => 1_500_000,
                'remaining_minor' => (20 * 195_000) - 1_500_000,
                'status' => 'waiting_production',
                'expected_ready_date' => now()->addDays(10)->toDateString(),
            ]);
        }

        // 8. Kiosk Runner Request (Kios Blok A minta barang ke Gudang Utama)
        if ($v0 !== null) {
            KioskRestockRequest::query()->create([
                'organization_id' => $orgId,
                'from_warehouse_id' => $mainWh->id,
                'to_kiosk_id' => $kioskWh->id,
                'requested_by' => $owner->id,
                'items_json' => [
                    [
                        'product_variant_id' => $v0->id,
                        'sku' => $v0->sku,
                        'qty_requested' => 8,
                        'qty_dispatched' => 8,
                    ],
                ],
                'status' => 'on_runner',
            ]);
        }

        // 9. Marketplace Settlements (Shopee & TikTok Shop) + Brankas Resi Retur COD
        $shopeeChannel = SalesChannel::query()->where('channel_type', 'shopee')->first();
        $tiktokChannel = SalesChannel::query()->where('channel_type', 'tiktok_shop')->first();

        if ($shopeeChannel !== null) {
            $journalService->recordMarketplaceSettlement(
                organizationId: $orgId,
                channel: $shopeeChannel,
                platformOrderSn: '261215SPX88192A',
                settlementDate: now()->subDays(2),
                grossSalesMinor: 6_450_000,
                sellerVoucherMinor: 250_000,
                platformAdminFeeMinor: 548_250,
                affiliateCommissionMinor: 310_000,
                shippingDiffMinor: 25_000,
                userId: $owner->id,
            );

            MarketplaceSettlement::query()->create([
                'organization_id' => $orgId,
                'sales_channel_id' => $shopeeChannel->id,
                'platform_order_sn' => '261216SPX90411B',
                'settlement_date' => now()->toDateString(),
                'gross_sales_minor' => 3_180_000,
                'seller_voucher_minor' => 100_000,
                'platform_admin_fee_minor' => 270_300,
                'affiliate_commission_minor' => 150_000,
                'shipping_diff_minor' => 0,
                'net_payout_minor' => 2_659_700,
                'status' => 'escrow_pending',
            ]);

            ShipmentReturnEvidence::query()->create([
                'organization_id' => $orgId,
                'sales_channel_id' => $shopeeChannel->id,
                'platform_order_sn' => '261214SPX77102R',
                'tracking_number' => 'SPXID0699210481',
                'status' => 'returned_intact',
                'outbound_scanned_by' => $owner->id,
                'condition_notes' => 'Paket COD ditolak pembeli, segel aman, baju kembali mulus ke stok.',
                'inspected_at' => now()->subDay(),
            ]);
        }

        if ($tiktokChannel !== null) {
            $journalService->recordMarketplaceSettlement(
                organizationId: $orgId,
                channel: $tiktokChannel,
                platformOrderSn: 'TT579012884102',
                settlementDate: now()->subDay(),
                grossSalesMinor: 4_890_000,
                sellerVoucherMinor: 150_000,
                platformAdminFeeMinor: 440_100,
                affiliateCommissionMinor: 380_000,
                shippingDiffMinor: 15_000,
                userId: $owner->id,
            );
        }

        // 10. Pengeluaran Operasional Harian (Iklan Ads, Packing, Gaji) & AP/AR
        $journalService->recordSimpleSellerAction($orgId, 'ads_expense', 1_850_000, '1120', now()->subDays(2), 'Budget Iklan TikTok Shop & Shopee Ads Mingguan', $owner->id);
        $journalService->recordSimpleSellerAction($orgId, 'packing_expense', 420_000, '1110', now()->subDay(), 'Beli Polymailer, Hangtag & Lakban Fragile', $owner->id);
        $journalService->recordSimpleSellerAction($orgId, 'store_opex', 950_000, '1120', now(), 'Listrik, Wi-Fi Kios & Kebersihan Gudang', $owner->id);

        ApArEntry::query()->create([
            'organization_id' => $orgId,
            'entry_type' => 'payable_ap',
            'counterparty_name' => 'Konveksi Makmur Bandung',
            'reference_code' => 'INV-CMT-2026-041',
            'total_amount_minor' => 4_800_000,
            'paid_amount_minor' => 1_800_000,
            'due_date' => now()->addDays(9)->toDateString(),
            'status' => 'partial',
        ]);

        // 11. Produksi Garmen CMT: Vendor, Kain Roll (Lot/Shade) & SPK Produksi
        $cmtVendor = CmtVendor::query()->firstOrCreate(
            ['organization_id' => $orgId, 'code' => 'CMT-BDG01'],
            ['name' => 'Konveksi Makmur Bandung', 'phone' => '08122003344', 'default_rate_per_pcs_minor' => 32_000, 'is_active' => true]
        );

        $rawFabric = RawMaterial::query()->firstOrCreate(
            ['organization_id' => $orgId, 'code' => 'FAB-LIN-SGE'],
            ['name' => 'Kain European Linen 40s Sage', 'category' => 'fabric', 'uom' => 'yard', 'unit_cost_minor' => 38_000, 'qty_on_hand_x100' => 10200]
        );

        FabricRoll::query()->firstOrCreate(
            ['organization_id' => $orgId, 'roll_number' => 'ROLL-26-01'],
            [
                'raw_material_id' => $rawFabric->id,
                'lot_dye_batch' => 'LOT-27A',
                'initial_length_x100' => 6500,
                'remaining_length_x100' => 4200,
                'uom' => 'yard',
                'unit_cost_minor' => 38_000,
                'status' => 'available',
            ]
        );

        FabricRoll::query()->firstOrCreate(
            ['organization_id' => $orgId, 'roll_number' => 'ROLL-26-02'],
            [
                'raw_material_id' => $rawFabric->id,
                'lot_dye_batch' => 'LOT-27A',
                'initial_length_x100' => 6000,
                'remaining_length_x100' => 6000,
                'uom' => 'yard',
                'unit_cost_minor' => 38_000,
                'status' => 'available',
            ]
        );

        if ($firstStyle !== null) {
            ProductionOrder::query()->firstOrCreate(
                ['organization_id' => $orgId, 'spk_number' => 'SPK-2026-001'],
                [
                    'product_style_id' => $firstStyle->id,
                    'cmt_vendor_id' => $cmtVendor->id,
                    'target_warehouse_id' => $mainWh->id,
                    'status' => 'completed',
                    'planned_qty' => 120,
                    'actual_cut_qty' => 118,
                    'material_cost_minor' => 7_250_000,
                    'cmt_rate_per_pcs_minor' => 32_000,
                    'finishing_cost_minor' => 450_000,
                    'fabric_issued_length_x100' => 18000,
                    'wastage_variance_bps' => 240,
                    'high_wastage_alert' => false,
                    'lot_shade_warning' => false,
                    'actual_unit_cogs_minor' => 97_254,
                ]
            );

            ProductionOrder::query()->firstOrCreate(
                ['organization_id' => $orgId, 'spk_number' => 'SPK-2026-002'],
                [
                    'product_style_id' => $firstStyle->id,
                    'cmt_vendor_id' => $cmtVendor->id,
                    'target_warehouse_id' => $mainWh->id,
                    'status' => 'cutting',
                    'planned_qty' => 150,
                    'actual_cut_qty' => 148,
                    'material_cost_minor' => 8_740_000,
                    'cmt_rate_per_pcs_minor' => 32_000,
                    'finishing_cost_minor' => 500_000,
                    'fabric_issued_length_x100' => 23000,
                    'wastage_variance_bps' => 290,
                    'high_wastage_alert' => false,
                    'lot_shade_warning' => false,
                    'actual_unit_cogs_minor' => 0,
                ]
            );
        }

        // 12. Jalankan Pre-Agregasi Analitik ABC x FSN, Broken Size, & Frozen Cash Deadstock
        $analyticsService->aggregateForOrganization($orgId);
    }
}
