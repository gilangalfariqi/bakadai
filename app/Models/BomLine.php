<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $product_style_id
 * @property string|null $style_colorway_id
 * @property string $raw_material_id
 * @property int $consumption_per_pcs_x100
 * @property int $wastage_allowance_bps
 */
class BomLine extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'product_style_id',
        'style_colorway_id',
        'raw_material_id',
        'consumption_per_pcs_x100',
        'wastage_allowance_bps',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'consumption_per_pcs_x100' => 'integer',
            'wastage_allowance_bps' => 'integer',
        ];
    }
}
