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
 * @property string $product_variant_id
 * @property Carbon $metric_date
 * @property int $qty_sold_30d
 * @property int $gross_revenue_30d_minor
 * @property int $cogs_30d_minor
 * @property int $gross_profit_30d_minor
 * @property int $qty_on_hand_snapshot
 * @property int $daily_velocity_x100
 * @property int|null $days_of_supply
 * @property int $sell_through_bps
 * @property int|null $days_since_last_sale
 * @property string $abc_class
 * @property string $fsn_class
 * @property bool $is_broken_size
 * @property int $frozen_cash_minor
 */
class SkuDailyMetric extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'product_variant_id',
        'metric_date',
        'qty_sold_30d',
        'gross_revenue_30d_minor',
        'cogs_30d_minor',
        'gross_profit_30d_minor',
        'qty_on_hand_snapshot',
        'daily_velocity_x100',
        'days_of_supply',
        'sell_through_bps',
        'days_since_last_sale',
        'abc_class',
        'fsn_class',
        'is_broken_size',
        'frozen_cash_minor',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'metric_date' => 'date',
            'qty_sold_30d' => 'integer',
            'gross_revenue_30d_minor' => 'integer',
            'cogs_30d_minor' => 'integer',
            'gross_profit_30d_minor' => 'integer',
            'qty_on_hand_snapshot' => 'integer',
            'daily_velocity_x100' => 'integer',
            'days_of_supply' => 'integer',
            'sell_through_bps' => 'integer',
            'days_since_last_sale' => 'integer',
            'is_broken_size' => 'boolean',
            'frozen_cash_minor' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<ProductVariant, $this>
     */
    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
