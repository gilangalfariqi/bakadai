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
 * @property string $product_style_id
 * @property string $uom_type
 * @property int $pcs_multiplier
 * @property int $min_qty_packs
 * @property int $tier_price_per_pcs_minor
 * @property int $floor_price_per_pcs_minor
 */
class ProductPackTier extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'product_style_id',
        'uom_type',
        'pcs_multiplier',
        'min_qty_packs',
        'tier_price_per_pcs_minor',
        'floor_price_per_pcs_minor',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'pcs_multiplier' => 'integer',
            'min_qty_packs' => 'integer',
            'tier_price_per_pcs_minor' => 'integer',
            'floor_price_per_pcs_minor' => 'integer',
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
     * @return HasMany<ProductPackTierItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(ProductPackTierItem::class);
    }
}
