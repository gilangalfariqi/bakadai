<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $product_style_id
 * @property string $style_colorway_id
 * @property string $sku
 * @property string $short_code
 * @property string $barcode
 * @property string $size_code
 * @property int $size_sort_order
 * @property bool $is_core_size
 * @property string $grade
 * @property int $avg_unit_cost_minor
 * @property int $retail_price_minor
 * @property int $wholesale_price_minor
 * @property int $reorder_point
 * @property bool $is_active
 */
class ProductVariant extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'product_style_id',
        'style_colorway_id',
        'sku',
        'short_code',
        'barcode',
        'size_code',
        'size_sort_order',
        'is_core_size',
        'grade',
        'avg_unit_cost_minor',
        'retail_price_minor',
        'wholesale_price_minor',
        'reorder_point',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size_sort_order' => 'integer',
            'is_core_size' => 'boolean',
            'avg_unit_cost_minor' => 'integer',
            'retail_price_minor' => 'integer',
            'wholesale_price_minor' => 'integer',
            'reorder_point' => 'integer',
            'is_active' => 'boolean',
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
     * @return BelongsTo<StyleColorway, $this>
     */
    public function colorway(): BelongsTo
    {
        return $this->belongsTo(StyleColorway::class, 'style_colorway_id');
    }
}
