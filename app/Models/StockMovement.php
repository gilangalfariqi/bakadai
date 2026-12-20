<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Immutable append-only Stock Card ledger row.
 *
 * @property string $id
 * @property string $organization_id
 * @property string $warehouse_id
 * @property string $product_variant_id
 * @property StockMovementType $movement_type
 * @property int $quantity_delta
 * @property int $balance_after
 * @property int $unit_cost_minor
 * @property int $total_cost_minor
 * @property string|null $reference_type
 * @property string|null $reference_id
 * @property string|null $reference_code
 * @property string|null $notes
 * @property bool $needs_discrepancy_review
 * @property string|null $created_by
 * @property Carbon $moved_at
 */
class StockMovement extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    public const UPDATED_AT = null;

    protected $fillable = [
        'organization_id',
        'warehouse_id',
        'product_variant_id',
        'movement_type',
        'quantity_delta',
        'balance_after',
        'unit_cost_minor',
        'total_cost_minor',
        'reference_type',
        'reference_id',
        'reference_code',
        'notes',
        'needs_discrepancy_review',
        'created_by',
        'moved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'movement_type' => StockMovementType::class,
            'quantity_delta' => 'integer',
            'balance_after' => 'integer',
            'unit_cost_minor' => 'integer',
            'total_cost_minor' => 'integer',
            'needs_discrepancy_review' => 'boolean',
            'moved_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Warehouse, $this>
     */
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    /**
     * @return BelongsTo<ProductVariant, $this>
     */
    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
