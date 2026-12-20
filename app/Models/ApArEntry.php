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
 * @property string $entry_type
 * @property string $counterparty_name
 * @property string $reference_code
 * @property int $total_amount_minor
 * @property int $paid_amount_minor
 * @property Carbon $due_date
 * @property string $status
 */
class ApArEntry extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'entry_type',
        'counterparty_name',
        'reference_code',
        'total_amount_minor',
        'paid_amount_minor',
        'due_date',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_amount_minor' => 'integer',
            'paid_amount_minor' => 'integer',
            'due_date' => 'date',
        ];
    }
}
