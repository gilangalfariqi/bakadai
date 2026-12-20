<?php

declare(strict_types=1);

namespace App\Modules\Bookkeeping\Services;

use App\Models\Account;
use App\Models\AccountingPeriodLock;
use App\Models\JournalEntry;
use App\Models\JournalEntryLine;
use App\Models\MarketplaceSettlement;
use App\Models\SalesChannel;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class AutomatedJournalService
{
    public function __construct(
        private readonly ApparelCoaSeederService $coaSeeder,
    ) {}

    /**
     * Core strictly balanced double-entry posting engine.
     * - Enforces accounting_period_locks (anti-backdating).
     * - Enforces SUM(debit_minor) === SUM(credit_minor) in BIGINT Rupiah.
     * - Optionally absorbs Rp 1-5 rounding remainders into 6990 Rounding Variance.
     *
     * @param  list<array{account_code: string, debit_minor?: int, credit_minor?: int, memo?: string|null}>  $lines
     */
    public function post(
        string $organizationId,
        Carbon $entryDate,
        string $description,
        array $lines,
        ?string $sourceType = null,
        ?string $sourceId = null,
        ?string $salesChannelId = null,
        ?string $userId = null,
        bool $allowSmallRoundingVariance = false,
    ): JournalEntry {
        $this->assertPeriodNotLocked($organizationId, $entryDate);
        $this->coaSeeder->seedForOrganization($organizationId);

        if (count($lines) < 2) {
            throw ValidationException::withMessages(['lines' => 'Jurnal double-entry minimal membutuhkan 2 baris.']);
        }

        $totalDebit = 0;
        $totalCredit = 0;
        foreach ($lines as $line) {
            $debit = (int) ($line['debit_minor'] ?? 0);
            $credit = (int) ($line['credit_minor'] ?? 0);
            if ($debit < 0 || $credit < 0 || ($debit === 0 && $credit === 0)) {
                throw ValidationException::withMessages(['lines' => 'Nilai debit/kredit harus bilangan bulat positif.']);
            }
            $totalDebit += $debit;
            $totalCredit += $credit;
        }

        $diff = $totalDebit - $totalCredit;
        if ($diff !== 0) {
            if ($allowSmallRoundingVariance && abs($diff) <= 5) {
                $lines[] = [
                    'account_code' => '6990',
                    'debit_minor' => $diff < 0 ? abs($diff) : 0,
                    'credit_minor' => $diff > 0 ? $diff : 0,
                    'memo' => 'Auto Rounding Variance',
                ];
            } else {
                throw ValidationException::withMessages([
                    'journal' => "Jurnal tidak seimbang! Total Debit (Rp {$totalDebit}) !== Total Kredit (Rp {$totalCredit}).",
                ]);
            }
        }

        return DB::transaction(function () use (
            $organizationId,
            $entryDate,
            $description,
            $lines,
            $sourceType,
            $sourceId,
            $salesChannelId,
            $userId,
        ): JournalEntry {
            $codes = array_values(array_unique(array_column($lines, 'account_code')));
            $accounts = Account::query()
                ->where('organization_id', $organizationId)
                ->whereIn('code', $codes)
                ->get()
                ->keyBy('code');

            $entryNumber = sprintf('JRN-%s-%s', $entryDate->format('Ymd'), Str::upper(Str::random(6)));

            $entry = JournalEntry::query()->create([
                'organization_id' => $organizationId,
                'entry_number' => $entryNumber,
                'entry_date' => $entryDate->toDateString(),
                'description' => $description,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'sales_channel_id' => $salesChannelId,
                'created_by' => $userId,
            ]);

            foreach ($lines as $line) {
                $account = $accounts->get($line['account_code']);
                if ($account === null) {
                    throw ValidationException::withMessages([
                        'account_code' => "Kode akun {$line['account_code']} tidak ditemukan.",
                    ]);
                }

                JournalEntryLine::query()->create([
                    'organization_id' => $organizationId,
                    'journal_entry_id' => $entry->id,
                    'account_id' => $account->id,
                    'debit_minor' => (int) ($line['debit_minor'] ?? 0),
                    'credit_minor' => (int) ($line['credit_minor'] ?? 0),
                    'memo' => $line['memo'] ?? null,
                ]);
            }

            return $entry->load('lines.account');
        });
    }

    /**
     * Mode Mudah Seller: record everyday business transaction without exposing Debit/Credit.
     */
    public function recordSimpleSellerAction(
        string $organizationId,
        string $actionType,
        int $amountMinor,
        string $paymentAccountCode,
        Carbon $entryDate,
        string $description,
        ?string $userId = null,
    ): JournalEntry {
        if ($amountMinor <= 0) {
            throw ValidationException::withMessages(['amount_minor' => 'Nominal harus lebih besar dari Rp 0.']);
        }

        $lines = match ($actionType) {
            'ads_expense' => [
                ['account_code' => '6130', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'packing_expense' => [
                ['account_code' => '6150', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'payroll_expense' => [
                ['account_code' => '6210', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'store_opex' => [
                ['account_code' => '6220', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'endorse_expense' => [
                ['account_code' => '6140', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'shipping_rts_expense' => [
                ['account_code' => '6160', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'owner_prive' => [
                ['account_code' => '3200', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => $paymentAccountCode, 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'owner_capital_in' => [
                ['account_code' => $paymentAccountCode, 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '3100', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'pos_cash_sale' => [
                ['account_code' => $paymentAccountCode, 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '4110', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'wholesale_cash_sale' => [
                ['account_code' => $paymentAccountCode, 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '4130', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'cash_to_bank_deposit' => [
                ['account_code' => '1120', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '1110', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'bank_to_cash_withdraw' => [
                ['account_code' => '1110', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '1120', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            'escrow_to_bank_payout' => [
                ['account_code' => '1120', 'debit_minor' => $amountMinor, 'memo' => $description],
                ['account_code' => '1131', 'credit_minor' => $amountMinor, 'memo' => $description],
            ],
            default => throw ValidationException::withMessages(['action_type' => "Tipe aksi '{$actionType}' tidak dikenal."]),
        };

        return $this->post(
            organizationId: $organizationId,
            entryDate: $entryDate,
            description: $description,
            lines: $lines,
            sourceType: 'seller_quick_entry',
            userId: $userId,
        );
    }

    /**
     * Reconcile Marketplace Settlement (anti-double counting per platform_order_sn)
     * and automatically book Net Bank Payout + Platform Admin Fee + Affiliate Commission + Shipping Diff.
     */
    public function recordMarketplaceSettlement(
        string $organizationId,
        SalesChannel $channel,
        string $platformOrderSn,
        Carbon $settlementDate,
        int $grossSalesMinor,
        int $sellerVoucherMinor,
        int $platformAdminFeeMinor,
        int $affiliateCommissionMinor,
        int $shippingDiffMinor,
        ?string $userId = null,
    ): MarketplaceSettlement {
        $cleanOrderSn = strtoupper(trim($platformOrderSn));

        $exists = MarketplaceSettlement::query()
            ->where('organization_id', $organizationId)
            ->where('sales_channel_id', $channel->id)
            ->where('platform_order_sn', $cleanOrderSn)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'platform_order_sn' => "Order SN {$cleanOrderSn} pada kanal {$channel->account_name} sudah pernah direkonsiliasi (anti-double counting).",
            ]);
        }

        $netPayout = $grossSalesMinor - $sellerVoucherMinor - $platformAdminFeeMinor - $affiliateCommissionMinor - $shippingDiffMinor;

        if ($netPayout < 0) {
            throw ValidationException::withMessages([
                'net_payout_minor' => 'Total potongan melebihi harga jual kotor.',
            ]);
        }

        return DB::transaction(function () use (
            $organizationId,
            $channel,
            $cleanOrderSn,
            $settlementDate,
            $grossSalesMinor,
            $sellerVoucherMinor,
            $platformAdminFeeMinor,
            $affiliateCommissionMinor,
            $shippingDiffMinor,
            $netPayout,
            $userId,
        ): MarketplaceSettlement {
            $lines = [
                ['account_code' => '4120', 'credit_minor' => $grossSalesMinor, 'memo' => "Penjualan {$channel->account_name} #{$cleanOrderSn}"],
            ];

            if ($netPayout > 0) {
                $lines[] = ['account_code' => '1120', 'debit_minor' => $netPayout, 'memo' => "Cair bersih #{$cleanOrderSn}"];
            }
            if ($sellerVoucherMinor > 0) {
                $lines[] = ['account_code' => '4210', 'debit_minor' => $sellerVoucherMinor, 'memo' => "Voucher penjual #{$cleanOrderSn}"];
            }
            if ($platformAdminFeeMinor > 0) {
                $lines[] = ['account_code' => '6110', 'debit_minor' => $platformAdminFeeMinor, 'memo' => "Biaya admin platform #{$cleanOrderSn}"];
            }
            if ($affiliateCommissionMinor > 0) {
                $lines[] = ['account_code' => '6120', 'debit_minor' => $affiliateCommissionMinor, 'memo' => "Komisi affiliate #{$cleanOrderSn}"];
            }
            if ($shippingDiffMinor > 0) {
                $lines[] = ['account_code' => '6160', 'debit_minor' => $shippingDiffMinor, 'memo' => "Selisih ongkir #{$cleanOrderSn}"];
            }

            $journal = $this->post(
                organizationId: $organizationId,
                entryDate: $settlementDate,
                description: "Rekonsiliasi {$channel->account_name} — {$cleanOrderSn}",
                lines: $lines,
                sourceType: 'marketplace_settlement',
                salesChannelId: $channel->id,
                userId: $userId,
            );

            return MarketplaceSettlement::query()->create([
                'organization_id' => $organizationId,
                'sales_channel_id' => $channel->id,
                'platform_order_sn' => $cleanOrderSn,
                'settlement_date' => $settlementDate->toDateString(),
                'gross_sales_minor' => $grossSalesMinor,
                'seller_voucher_minor' => $sellerVoucherMinor,
                'platform_admin_fee_minor' => $platformAdminFeeMinor,
                'affiliate_commission_minor' => $affiliateCommissionMinor,
                'shipping_diff_minor' => $shippingDiffMinor,
                'net_payout_minor' => $netPayout,
                'status' => 'settled',
                'journal_entry_id' => $journal->id,
                'settled_by' => $userId,
            ]);
        });
    }

    private function assertPeriodNotLocked(string $organizationId, Carbon $entryDate): void
    {
        /** @var AccountingPeriodLock|null $latestLock */
        $latestLock = AccountingPeriodLock::query()
            ->where('organization_id', $organizationId)
            ->orderByDesc('locked_until_date')
            ->first();

        if ($latestLock !== null && $entryDate->startOfDay()->lessThanOrEqualTo($latestLock->locked_until_date->startOfDay())) {
            throw ValidationException::withMessages([
                'entry_date' => "Periode pembukuan sampai {$latestLock->locked_until_date->toDateString()} sudah dikunci (Tutup Buku).",
            ]);
        }
    }
}
