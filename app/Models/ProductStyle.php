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
 * @property string|null $collection_id
 * @property string $style_code
 * @property string $name
 * @property string $category
 * @property string $size_scale
 * @property int $base_cost_minor
 * @property int $retail_price_minor
 * @property int $wholesale_price_minor
 * @property array<string, mixed>|null $size_chart_json
 * @property string $status
 */
class ProductStyle extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'collection_id',
        'style_code',
        'name',
        'category',
        'size_scale',
        'base_cost_minor',
        'retail_price_minor',
        'wholesale_price_minor',
        'size_chart_json',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'base_cost_minor' => 'integer',
            'retail_price_minor' => 'integer',
            'wholesale_price_minor' => 'integer',
            'size_chart_json' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Collection, $this>
     */
    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    /**
     * @return HasMany<StyleColorway, $this>
     */
    public function colorways(): HasMany
    {
        return $this->hasMany(StyleColorway::class);
    }

    /**
     * @return HasMany<ProductVariant, $this>
     */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('size_sort_order');
    }
}
