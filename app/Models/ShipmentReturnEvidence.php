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
 * @property string $platform_order_sn
 * @property string $tracking_number
 * @property string $status
 * @property string|null $outbound_scanned_by
 * @property string|null $return_unboxing_media_url
 * @property string|null $condition_notes
 * @property Carbon|null $inspected_at
 */
class ShipmentReturnEvidence extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $table = 'shipment_return_evidences';

    protected $fillable = [
        'organization_id',
        'sales_channel_id',
        'platform_order_sn',
        'tracking_number',
        'status',
        'outbound_scanned_by',
        'return_unboxing_media_url',
        'condition_notes',
        'inspected_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'inspected_at' => 'datetime',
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
