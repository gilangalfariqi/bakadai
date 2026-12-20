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
 * @property string $sales_order_id
 * @property string $payment_method
 * @property int $amount_minor
 * @property string|null $reference_no
 * @property Carbon $paid_at
 * @property string|null $received_by
 */
class SalesPayment extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'sales_order_id',
        'payment_method',
        'amount_minor',
        'reference_no',
        'paid_at',
        'received_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount_minor' => 'integer',
            'paid_at' => 'datetime',
        ];
    }
}
