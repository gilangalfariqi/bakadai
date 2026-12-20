<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $spk_number
 * @property string $product_style_id
 * @property string|null $cmt_vendor_id
 * @property string $target_warehouse_id
 * @property string $status
 * @property int $planned_qty
 * @property int $actual_cut_qty
 * @property int $material_cost_minor
 * @property int $cmt_rate_per_pcs_minor
 * @property int $finishing_cost_minor
 * @property int $fabric_issued_length_x100
 * @property int $wastage_variance_bps
 * @property bool $high_wastage_alert
 * @property bool $lot_shade_warning
 * @property int $actual_unit_cogs_minor
 */
class ProductionOrder extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'spk_number',
        'product_style_id',
        'cmt_vendor_id',
        'target_warehouse_id',
        'status',
        'planned_qty',
        'actual_cut_qty',
        'material_cost_minor',
        'cmt_rate_per_pcs_minor',
        'finishing_cost_minor',
        'fabric_issued_length_x100',
        'wastage_variance_bps',
        'high_wastage_alert',
        'lot_shade_warning',
        'actual_unit_cogs_minor',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'planned_qty' => 'integer',
            'actual_cut_qty' => 'integer',
            'material_cost_minor' => 'integer',
            'cmt_rate_per_pcs_minor' => 'integer',
            'finishing_cost_minor' => 'integer',
            'fabric_issued_length_x100' => 'integer',
            'wastage_variance_bps' => 'integer',
            'high_wastage_alert' => 'boolean',
            'lot_shade_warning' => 'boolean',
            'actual_unit_cogs_minor' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<ProductStyle, $this>
     */
    public function style(): BelongsTo
    {
        return $this->belongsTo(ProductStyle::class, 'product_style_id');
    }

    /**
     * @return BelongsTo<CmtVendor, $this>
     */
    public function vendor(): BelongsTo
    {
        return $this->belongsTo(CmtVendor::class, 'cmt_vendor_id');
    }

    /**
     * @return HasMany<ProductionQcResult, $this>
     */
    public function qcResults(): HasMany
    {
        return $this->hasMany(ProductionQcResult::class);
    }
}
