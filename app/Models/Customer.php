<?php

declare(strict_types=1);

namespace App\Models;

use App\Modules\Tenancy\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * @property string $id
 * @property string $organization_id
 * @property string $code
 * @property string $name
 * @property string $phone
 * @property string|null $shop_name
 * @property string|null $city
 * @property string $customer_type
 * @property bool $is_active
 */
class Customer extends Model
{
    use BelongsToOrganization;
    use HasUuids;

    protected $fillable = [
        'organization_id',
        'code',
        'name',
        'phone',
        'shop_name',
        'city',
        'customer_type',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasOne<CustomerCreditAccount, $this>
     */
    public function creditAccount(): HasOne
    {
        return $this->hasOne(CustomerCreditAccount::class);
    }
}
