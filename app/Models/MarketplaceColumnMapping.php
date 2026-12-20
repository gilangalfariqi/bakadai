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
 * @property string $template_name
 * @property array<string, string> $mapping_json
 * @property bool $is_default
 */
class MarketplaceColumnMapping extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'channel_type',
        'template_name',
        'mapping_json',
        'is_default',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'mapping_json' => 'array',
            'is_default' => 'boolean',
        ];
    }
}
