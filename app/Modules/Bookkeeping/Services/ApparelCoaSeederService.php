<?php

declare(strict_types=1);

namespace App\Modules\Bookkeeping\Services;

use App\Models\Account;

final class ApparelCoaSeederService
{
    /** @var list<array{code: string, name: string, type: string, normal_balance: string}> */
    private const DEFAULT_ACCOUNTS = [
        // 1000 — ASET
        ['code' => '1110', 'name' => 'Kas Tunai Laci Kasir Toko', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1120', 'name' => 'Rekening Bank Utama (BCA / Mandiri / BRI)', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1131', 'name' => 'Piutang Saldo Mengendap Marketplace (Escrow)', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1132', 'name' => 'Piutang Pelanggan Grosir / Reseller (AR)', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1141', 'name' => 'Persediaan Bahan Baku Kain & Aksesoris', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1142', 'name' => 'Persediaan Dalam Proses / WIP Konveksi', 'type' => 'asset', 'normal_balance' => 'debit'],
        ['code' => '1143', 'name' => 'Persediaan Barang Jadi Pakaian', 'type' => 'asset', 'normal_balance' => 'debit'],

        // 2000 — KEWAJIBAN
        ['code' => '2110', 'name' => 'Hutang Supplier / Ongkos Jahit Konveksi (AP)', 'type' => 'liability', 'normal_balance' => 'credit'],
        ['code' => '2120', 'name' => 'Uang Muka / DP Pelanggan Pre-Order', 'type' => 'liability', 'normal_balance' => 'credit'],
        ['code' => '2130', 'name' => 'Hutang Pajak (PPh Final UMKM 0,5% / PPN)', 'type' => 'liability', 'normal_balance' => 'credit'],

        // 3000 — EKUITAS
        ['code' => '3100', 'name' => 'Modal Pemilik', 'type' => 'equity', 'normal_balance' => 'credit'],
        ['code' => '3200', 'name' => 'Prive / Penarikan Pribadi Pemilik', 'type' => 'equity', 'normal_balance' => 'debit'],
        ['code' => '3300', 'name' => 'Laba Ditahan', 'type' => 'equity', 'normal_balance' => 'credit'],

        // 4000 — PENDAPATAN
        ['code' => '4110', 'name' => 'Penjualan Kasir Toko / Butik (POS)', 'type' => 'revenue', 'normal_balance' => 'credit'],
        ['code' => '4120', 'name' => 'Penjualan Online & Marketplace', 'type' => 'revenue', 'normal_balance' => 'credit'],
        ['code' => '4130', 'name' => 'Penjualan Grosir & Reseller', 'type' => 'revenue', 'normal_balance' => 'credit'],
        ['code' => '4210', 'name' => 'Diskon Voucher Penjual & Potongan Harga', 'type' => 'contra_revenue', 'normal_balance' => 'debit'],
        ['code' => '4220', 'name' => 'Retur Penjualan', 'type' => 'contra_revenue', 'normal_balance' => 'debit'],

        // 5000 — HPP / COGS
        ['code' => '5100', 'name' => 'HPP Pakaian Terjual', 'type' => 'cogs', 'normal_balance' => 'debit'],
        ['code' => '5200', 'name' => 'Beban Kerusakan, Reject & Selisih Susut Stok', 'type' => 'cogs', 'normal_balance' => 'debit'],

        // 6000 — BEBAN PENJUALAN & OPERASIONAL
        ['code' => '6110', 'name' => 'Biaya Admin & Layanan Platform Marketplace', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6120', 'name' => 'Komisi Affiliator / KOL Penjualan', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6130', 'name' => 'Biaya Iklan Digital (Shopee/TikTok/Meta Ads)', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6140', 'name' => 'Beban Produk Endorse, Sample Live & Photoshoot', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6150', 'name' => 'Biaya Kemasan / Packing', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6160', 'name' => 'Selisih Ongkos Kirim & Biaya Retur COD (RTS)', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6210', 'name' => 'Gaji Staf, Komisi SPG & Upah Admin', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6220', 'name' => 'Sewa Ruko/Gudang, Listrik, Internet & Software', 'type' => 'expense', 'normal_balance' => 'debit'],
        ['code' => '6990', 'name' => 'Selisih Pembulatan (Rounding Variance)', 'type' => 'expense', 'normal_balance' => 'debit'],
    ];

    public function seedForOrganization(string $organizationId): void
    {
        foreach (self::DEFAULT_ACCOUNTS as $acc) {
            Account::query()->firstOrCreate(
                [
                    'organization_id' => $organizationId,
                    'code' => $acc['code'],
                ],
                [
                    'name' => $acc['name'],
                    'type' => $acc['type'],
                    'normal_balance' => $acc['normal_balance'],
                    'is_system' => true,
                    'is_active' => true,
                ]
            );
        }
    }
}
