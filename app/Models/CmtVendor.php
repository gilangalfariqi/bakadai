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
 * @property string|null $phone
 * @property int $default_rate_per_pcs_minor
 * @property bool $is_active
 */
class CmtVendor extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'phone',
        'default_rate_per_pcs_minor',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'default_rate_per_pcs_minor' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
