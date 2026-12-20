<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Authorization\FeatureFlags;
use App\Modules\Bookkeeping\Services\ApparelCoaSeederService;
use App\Modules\Catalog\Services\DemoSandboxService;
use App\Modules\Tenancy\TenantContext;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(FashionOsCoreSeeder::class);

        $org = Organization::query()->firstOrCreate(
            ['slug' => 'nusantara-atelier'],
            [
                'name' => 'Nusantara Atelier',
                'currency' => 'IDR',
                'timezone' => 'Asia/Jakarta',
                'owner_pin_hash' => Hash::make('123456'),
                'settings' => [
                    'modes' => [
                        FeatureFlags::MARKETPLACE_MODE => true,
                        FeatureFlags::WHOLESALE_PASAR_MODE => true,
                        FeatureFlags::GARMENT_MANUFACTURING => true,
                    ],
                ],
            ]
        );

        $owner = User::query()->firstOrCreate(
            ['email' => 'owner@fashionos.test'],
            [
                'organization_id' => $org->id,
                'name' => 'Owner Nusantara',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
        $owner->syncRoles([FashionRole::Owner->value]);

        // Platform Admin (Read-Only Cross-Account Analytics)
        $platformAdmin = User::query()->firstOrCreate(
            ['email' => 'admin@fashionos.test'],
            [
                'organization_id' => $org->id,
                'name' => 'Platform Admin Fashion OS',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ]
        );
        $platformAdmin->forceFill(['is_platform_admin' => true])->save();
        $platformAdmin->syncRoles([FashionRole::Auditor->value]);

        app(TenantContext::class)->set($org->id, $owner->id);

        $proPlan = Plan::query()->where('code', 'pro_seller')->first();
        if ($proPlan !== null) {
            Subscription::query()->firstOrCreate(
                ['organization_id' => $org->id],
                [
                    'plan_id' => $proPlan->id,
                    'status' => Subscription::STATUS_ACTIVE,
                    'current_period_ends_at' => now()->addMonth(),
                ]
            );
        }

        Warehouse::query()->firstOrCreate(
            ['organization_id' => $org->id, 'code' => 'WH-MAIN'],
            ['name' => 'Gudang Utama', 'type' => Warehouse::TYPE_MAIN, 'is_default' => true]
        );
        Warehouse::query()->firstOrCreate(
            ['organization_id' => $org->id, 'code' => 'KIOS-A'],
            ['name' => 'Kios Blok A Tanah Abang', 'type' => Warehouse::TYPE_KIOSK, 'is_default' => false]
        );

        app(ApparelCoaSeederService::class)->seedForOrganization($org->id);
        app(DemoSandboxService::class)->seedForOrganization($org);
        $this->call(FashionDemoOperationsSeeder::class);
        app(TenantContext::class)->reset();
    }
}
