<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $production_order_id
 * @property string $product_variant_id
 * @property int $qty_grade_a
 * @property int $qty_grade_b
 * @property int $qty_reject
 * @property string|null $defect_notes
 * @property string|null $inspected_by
 * @property Carbon $inspected_at
 */
class ProductionQcResult extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'production_order_id',
        'product_variant_id',
        'qty_grade_a',
        'qty_grade_b',
        'qty_reject',
        'defect_notes',
        'inspected_by',
        'inspected_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'qty_grade_a' => 'integer',
            'qty_grade_b' => 'integer',
            'qty_reject' => 'integer',
            'inspected_at' => 'datetime',
        ];
    }
}
