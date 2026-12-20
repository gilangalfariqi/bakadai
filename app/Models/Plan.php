<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $code
 * @property string $name
 * @property int $price_minor
 * @property int $max_skus
 * @property int $max_warehouses
 * @property int $max_users
 * @property int $monthly_ai_ocr_quota
 * @property bool $is_active
 */
class Plan extends Model
{
    use HasUuids;

    protected $fillable = [
        'code',
        'name',
        'price_minor',
        'max_skus',
        'max_warehouses',
        'max_users',
        'monthly_ai_ocr_quota',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_minor' => 'integer',
            'max_skus' => 'integer',
            'max_warehouses' => 'integer',
            'max_users' => 'integer',
            'monthly_ai_ocr_quota' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
