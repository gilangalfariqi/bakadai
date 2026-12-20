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
 * @property string $customer_id
 * @property int $credit_limit_minor
 * @property int $default_tempo_days
 * @property int $current_outstanding_minor
 * @property int $overdue_amount_minor
 * @property bool $is_blocked_at_pos
 */
class CustomerCreditAccount extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'customer_id',
        'credit_limit_minor',
        'default_tempo_days',
        'current_outstanding_minor',
        'overdue_amount_minor',
        'is_blocked_at_pos',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'credit_limit_minor' => 'integer',
            'default_tempo_days' => 'integer',
            'current_outstanding_minor' => 'integer',
            'overdue_amount_minor' => 'integer',
            'is_blocked_at_pos' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
