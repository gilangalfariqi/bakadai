<?php

declare(strict_types=1);

namespace App\Modules\Inventory\Enums;

use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * Master Single Source of Truth for all stock movements across Inventory,
 * Sales/POS, Wholesale Pasar, and Garment CMT Production modules.
 */
#[TypeScript]
enum StockMovementType: string
{
    // Inbound (+)
    case InSupplierPo = 'in_supplier_po';
    case InProductionQc = 'in_production_qc';
    case InCustomerReturn = 'in_customer_return';
    case InExchangeSwap = 'in_exchange_swap';
    case InTransferBranch = 'in_transfer_branch';
    case InOpnameSurplus = 'in_opname_surplus';

    // Outbound (-)
    case OutSalePos = 'out_sale_pos';
    case OutSaleOnline = 'out_sale_online';
    case OutSaleWholesale = 'out_sale_wholesale';
    case OutConsignment = 'out_consignment';
    case OutEndorseSample = 'out_endorse_sample';
    case OutExchangeSwap = 'out_exchange_swap';
    case OutTransferBranch = 'out_transfer_branch';
    case OutReturnToVendor = 'out_return_to_vendor';
    case OutDamagedReject = 'out_damaged_reject';
    case OutOpnameShortage = 'out_opname_shortage';
    case OutTransitDiscrepancy = 'out_transit_discrepancy';
    case OutProductionIssue = 'out_production_issue';

    public function isInbound(): bool
    {
        return str_starts_with($this->value, 'in_');
    }

    public function isOutbound(): bool
    {
        return str_starts_with($this->value, 'out_');
    }

    public function recalculatesMovingAverage(): bool
    {
        return match ($this) {
            self::InSupplierPo, self::InProductionQc => true,
            default => false,
        };
    }

    public function labelId(): string
    {
        return match ($this) {
            self::InSupplierPo => 'Masuk dari PO Supplier / Pabrik',
            self::InProductionQc => 'Masuk Hasil QC Produksi / Konveksi',
            self::InCustomerReturn => 'Retur Pelanggan / COD RTS (Karantina)',
            self::InExchangeSwap => 'Masuk Tukar Ukuran / Tukar Seri',
            self::InTransferBranch => 'Terima Mutasi Antar Gudang / Runner',
            self::InOpnameSurplus => 'Koreksi Lebih Stock Opname',
            self::OutSalePos => 'Terjual Kasir Toko (POS)',
            self::OutSaleOnline => 'Terjual Online & Marketplace',
            self::OutSaleWholesale => 'Terjual Grosir / Partai Besar',
            self::OutConsignment => 'Titip Jual Konsinyasi',
            self::OutEndorseSample => 'Endorse Influencer / Sample / Photoshoot',
            self::OutExchangeSwap => 'Keluar Pengganti Tukar Ukuran / Seri',
            self::OutTransferBranch => 'Kirim Mutasi ke Cabang / Kios (Runner)',
            self::OutReturnToVendor => 'Retur Barang Cacat ke Supplier / Konveksi',
            self::OutDamagedReject => 'Hapus Stok Rusak / Reject',
            self::OutOpnameShortage => 'Koreksi Kurang Stock Opname',
            self::OutTransitDiscrepancy => 'Selisih Hilang Pengiriman / Runner',
            self::OutProductionIssue => 'Pengeluaran Bahan Baku ke WIP Konveksi',
        };
    }
}
