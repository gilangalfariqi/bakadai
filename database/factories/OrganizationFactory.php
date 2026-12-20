<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Organization;
use App\Modules\Authorization\FeatureFlags;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<Organization>
 */
class OrganizationFactory extends Factory
{
    protected $model = Organization::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->company().' Atelier';

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(5)),
            'currency' => 'IDR',
            'timezone' => 'Asia/Jakarta',
            'owner_pin_hash' => Hash::make('123456'),
            'settings' => [
                'modes' => [
                    FeatureFlags::MARKETPLACE_MODE => true,
                    FeatureFlags::WHOLESALE_PASAR_MODE => false,
                    FeatureFlags::GARMENT_MANUFACTURING => false,
                ],
            ],
        ];
    }
}
