<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $sales_channel_id
 * @property string $platform_order_sn
 * @property Carbon $settlement_date
 * @property int $gross_sales_minor
 * @property int $seller_voucher_minor
 * @property int $platform_admin_fee_minor
 * @property int $affiliate_commission_minor
 * @property int $shipping_diff_minor
 * @property int $net_payout_minor
 * @property string $status
 * @property string|null $journal_entry_id
 * @property string|null $settled_by
 */
class MarketplaceSettlement extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'sales_channel_id',
        'platform_order_sn',
        'settlement_date',
        'gross_sales_minor',
        'seller_voucher_minor',
        'platform_admin_fee_minor',
        'affiliate_commission_minor',
        'shipping_diff_minor',
        'net_payout_minor',
        'status',
        'journal_entry_id',
        'settled_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'settlement_date' => 'date',
            'gross_sales_minor' => 'integer',
            'seller_voucher_minor' => 'integer',
            'platform_admin_fee_minor' => 'integer',
            'affiliate_commission_minor' => 'integer',
            'shipping_diff_minor' => 'integer',
            'net_payout_minor' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<SalesChannel, $this>
     */
    public function salesChannel(): BelongsTo
    {
        return $this->belongsTo(SalesChannel::class);
    }

    /**
     * @return BelongsTo<JournalEntry, $this>
     */
    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }
}
