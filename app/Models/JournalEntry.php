<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $entry_number
 * @property Carbon $entry_date
 * @property string $description
 * @property string|null $source_type
 * @property string|null $source_id
 * @property string|null $sales_channel_id
 * @property bool $is_reversed
 * @property string|null $created_by
 */
class JournalEntry extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'entry_number',
        'entry_date',
        'description',
        'source_type',
        'source_id',
        'sales_channel_id',
        'is_reversed',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'entry_date' => 'date',
            'is_reversed' => 'boolean',
        ];
    }

    /**
     * @return HasMany<JournalEntryLine, $this>
     */
    public function lines(): HasMany
    {
        return $this->hasMany(JournalEntryLine::class);
    }
}
