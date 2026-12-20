<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $channel_type
 * @property string $account_name
 * @property int $default_admin_fee_bps
 * @property bool $is_active
 */
class SalesChannel extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'channel_type',
        'account_name',
        'default_admin_fee_bps',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'default_admin_fee_bps' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
