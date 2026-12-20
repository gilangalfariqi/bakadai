<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $from_warehouse_id
 * @property string $to_kiosk_id
 * @property string|null $requested_by
 * @property string|null $fulfilled_by
 * @property list<array{product_variant_id: string, sku?: string, qty_requested: int, qty_dispatched?: int, qty_received?: int, discrepancy_qty?: int}> $items_json
 * @property string $status
 * @property Carbon|null $received_at
 */
class KioskRestockRequest extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'from_warehouse_id',
        'to_kiosk_id',
        'requested_by',
        'fulfilled_by',
        'items_json',
        'status',
        'received_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'items_json' => 'array',
            'received_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Warehouse, $this>
     */
    public function fromWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'from_warehouse_id');
    }

    /**
     * @return BelongsTo<Warehouse, $this>
     */
    public function toKiosk(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'to_kiosk_id');
    }
}
