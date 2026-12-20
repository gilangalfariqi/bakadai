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
 * @property string|null $sales_channel_id
 * @property string $file_name
 * @property string $status
 * @property int $total_rows
 * @property int $imported_styles
 * @property int $imported_variants
 * @property array<int, string>|null $error_summary_json
 * @property string|null $imported_by
 * @property Carbon|null $completed_at
 */
class MarketplaceImportBatch extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'sales_channel_id',
        'file_name',
        'status',
        'total_rows',
        'imported_styles',
        'imported_variants',
        'error_summary_json',
        'imported_by',
        'completed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_rows' => 'integer',
            'imported_styles' => 'integer',
            'imported_variants' => 'integer',
            'error_summary_json' => 'array',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<SalesChannel, $this>
     */
    public function salesChannel(): BelongsTo
    {
        return $this->belongsTo(SalesChannel::class);
    }
}
