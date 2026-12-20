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
 * @property string $customer_id
 * @property string|null $sales_order_id
 * @property string $product_variant_id
 * @property int $qty_ordered
 * @property int $dp_paid_minor
 * @property int $remaining_minor
 * @property Carbon|null $expected_ready_date
 * @property string $status
 */
class PreOrder extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'customer_id',
        'sales_order_id',
        'product_variant_id',
        'qty_ordered',
        'dp_paid_minor',
        'remaining_minor',
        'expected_ready_date',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'qty_ordered' => 'integer',
            'dp_paid_minor' => 'integer',
            'remaining_minor' => 'integer',
            'expected_ready_date' => 'date',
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
     * @return BelongsTo<ProductVariant, $this>
     */
    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
