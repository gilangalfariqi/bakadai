<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Plan;
use App\Modules\Authorization\Enums\FashionRole;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;

class FashionOsCoreSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'code' => 'starter',
                'name' => 'Starter Seller',
                'price_minor' => 149_000,
                'max_skus' => 500,
                'max_warehouses' => 2,
                'max_users' => 3,
                'monthly_ai_ocr_quota' => 30,
            ],
            [
                'code' => 'pro_seller',
                'name' => 'Pro Fashion Store',
                'price_minor' => 349_000,
                'max_skus' => 5_000,
                'max_warehouses' => 5,
                'max_users' => 15,
                'monthly_ai_ocr_quota' => 200,
            ],
            [
                'code' => 'brand_grosir',
                'name' => 'Brand & Grosir Enterprise',
                'price_minor' => 799_000,
                'max_skus' => 50_000,
                'max_warehouses' => 25,
                'max_users' => 100,
                'monthly_ai_ocr_quota' => 1_000,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::query()->updateOrCreate(['code' => $plan['code']], $plan);
        }

        if (Schema::hasTable('roles')) {
            foreach (FashionRole::cases() as $role) {
                Role::findOrCreate($role->value, 'web');
            }
        }
    }
}
