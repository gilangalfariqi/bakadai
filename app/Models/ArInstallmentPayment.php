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
 * @property string $customer_id
 * @property string $sales_order_id
 * @property int $amount_paid_minor
 * @property string $payment_method
 * @property Carbon $paid_at
 * @property string|null $received_by
 * @property string|null $proof_url
 * @property string|null $journal_entry_id
 */
class ArInstallmentPayment extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'customer_id',
        'sales_order_id',
        'amount_paid_minor',
        'payment_method',
        'paid_at',
        'received_by',
        'proof_url',
        'journal_entry_id',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount_paid_minor' => 'integer',
            'paid_at' => 'datetime',
        ];
    }
}
