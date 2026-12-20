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
 * @property string $color_code
 * @property string $color_name
 * @property string $hex_code
 * @property string|null $swatch_url
 */
class StyleColorway extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'product_style_id',
        'color_code',
        'color_name',
        'hex_code',
        'swatch_url',
    ];

    /**
     * @return BelongsTo<ProductStyle, $this>
     */
    public function style(): BelongsTo
    {
        return $this->belongsTo(ProductStyle::class, 'product_style_id');
    }

    /**
     * @return HasMany<ProductVariant, $this>
     */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class, 'style_colorway_id')->orderBy('size_sort_order');
    }
}
