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
 * @property string $raw_material_id
 * @property string $roll_number
 * @property string $lot_dye_batch
 * @property int $initial_length_x100
 * @property int $remaining_length_x100
 * @property string $uom
 * @property int $unit_cost_minor
 * @property string $status
 */
class FabricRoll extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'raw_material_id',
        'roll_number',
        'lot_dye_batch',
        'initial_length_x100',
        'remaining_length_x100',
        'uom',
        'unit_cost_minor',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'initial_length_x100' => 'integer',
            'remaining_length_x100' => 'integer',
            'unit_cost_minor' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<RawMaterial, $this>
     */
    public function rawMaterial(): BelongsTo
    {
        return $this->belongsTo(RawMaterial::class);
    }
}
