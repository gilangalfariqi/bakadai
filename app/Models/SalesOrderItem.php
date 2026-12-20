<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $sales_order_id
 * @property string|null $product_variant_id
 * @property string|null $product_pack_tier_id
 * @property string $uom_type
 * @property int $qty_packs
 * @property int $qty_pcs
 * @property int $original_unit_price_minor
 * @property int $negotiated_unit_price_minor
 * @property int $line_total_minor
 */
class SalesOrderItem extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'sales_order_id',
        'product_variant_id',
        'product_pack_tier_id',
        'uom_type',
        'qty_packs',
        'qty_pcs',
        'original_unit_price_minor',
        'negotiated_unit_price_minor',
        'line_total_minor',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'qty_packs' => 'integer',
            'qty_pcs' => 'integer',
            'original_unit_price_minor' => 'integer',
            'negotiated_unit_price_minor' => 'integer',
            'line_total_minor' => 'integer',
        ];
    }
}
