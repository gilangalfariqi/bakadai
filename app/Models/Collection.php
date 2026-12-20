<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $code
 * @property string $name
 * @property string|null $season_year
 * @property string $status
 */
class Collection extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'season_year',
        'status',
    ];

    /**
     * @return HasMany<ProductStyle, $this>
     */
    public function styles(): HasMany
    {
        return $this->hasMany(ProductStyle::class);
    }
}
