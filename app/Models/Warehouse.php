<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $code
 * @property string $name
 * @property string $type
 * @property bool $is_default
 * @property bool $is_active
 */
class Warehouse extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    public const TYPE_MAIN = 'main_warehouse';

    public const TYPE_KIOSK = 'store_kiosk';

    public const TYPE_RETURN_QUARANTINE = 'return_quarantine';

    public const TYPE_CONSIGNMENT = 'consignment_partner';

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'type',
        'is_default',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
