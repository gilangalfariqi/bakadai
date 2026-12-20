<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $code
 * @property string $name
 * @property string $category
 * @property string $uom
 * @property int $unit_cost_minor
 * @property int $qty_on_hand_x100
 */
class RawMaterial extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'category',
        'uom',
        'unit_cost_minor',
        'qty_on_hand_x100',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'unit_cost_minor' => 'integer',
            'qty_on_hand_x100' => 'integer',
        ];
    }
}
