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
 * @property string $warehouse_id
 * @property Carbon $shift_date
 * @property string|null $cashier_id
 * @property int $expected_cash_minor
 * @property int $actual_cash_minor
 * @property int $variance_minor
 * @property int $qris_transfer_minor
 * @property string|null $notes
 * @property Carbon $closed_at
 */
class DailyCashClosing extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'warehouse_id',
        'shift_date',
        'cashier_id',
        'expected_cash_minor',
        'actual_cash_minor',
        'variance_minor',
        'qris_transfer_minor',
        'notes',
        'closed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'shift_date' => 'date',
            'expected_cash_minor' => 'integer',
            'actual_cash_minor' => 'integer',
            'variance_minor' => 'integer',
            'qris_transfer_minor' => 'integer',
            'closed_at' => 'datetime',
        ];
    }
}
