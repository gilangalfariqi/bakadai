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
 * @property string $sales_order_id
 * @property string $cargo_provider_name
 * @property string $recipient_shop_name
 * @property string $destination_city
 * @property int $koli_total
 * @property int $total_pcs
 * @property int $porter_fee_minor
 * @property string $porter_charged_to
 * @property string|null $waybill_no
 * @property Carbon $dispatched_at
 */
class CargoDispatch extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'sales_order_id',
        'cargo_provider_name',
        'recipient_shop_name',
        'destination_city',
        'koli_total',
        'total_pcs',
        'porter_fee_minor',
        'porter_charged_to',
        'waybill_no',
        'dispatched_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'koli_total' => 'integer',
            'total_pcs' => 'integer',
            'porter_fee_minor' => 'integer',
            'dispatched_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<SalesOrder, $this>
     */
    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }
}
