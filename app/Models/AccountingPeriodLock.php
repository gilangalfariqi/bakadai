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
 * @property Carbon $locked_until_date
 * @property string|null $locked_by
 * @property string|null $notes
 */
class AccountingPeriodLock extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'locked_until_date',
        'locked_by',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'locked_until_date' => 'date',
        ];
    }
}
