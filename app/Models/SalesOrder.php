<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $order_number
 * @property string|null $client_uuid
 * @property string $warehouse_id
 * @property string|null $customer_id
 * @property string $order_type
 * @property int $subtotal_minor
 * @property int $negotiated_discount_minor
 * @property int $porter_fee_minor
 * @property int $grand_total_minor
 * @property int $paid_minor
 * @property int $outstanding_minor
 * @property string $payment_status
 * @property Carbon|null $due_date
 * @property bool $is_offline_sync
 * @property bool $owner_pin_approved
 * @property string|null $cashier_id
 * @property Carbon $sold_at
 */
class SalesOrder extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'order_number',
        'client_uuid',
        'warehouse_id',
        'customer_id',
        'order_type',
        'subtotal_minor',
        'negotiated_discount_minor',
        'porter_fee_minor',
        'grand_total_minor',
        'paid_minor',
        'outstanding_minor',
        'payment_status',
        'due_date',
        'is_offline_sync',
        'owner_pin_approved',
        'cashier_id',
        'sold_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'subtotal_minor' => 'integer',
            'negotiated_discount_minor' => 'integer',
            'porter_fee_minor' => 'integer',
            'grand_total_minor' => 'integer',
            'paid_minor' => 'integer',
            'outstanding_minor' => 'integer',
            'due_date' => 'date',
            'is_offline_sync' => 'boolean',
            'owner_pin_approved' => 'boolean',
            'sold_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * @return HasMany<SalesOrderItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(SalesOrderItem::class);
    }

    /**
     * @return HasMany<SalesPayment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(SalesPayment::class);
    }
}
