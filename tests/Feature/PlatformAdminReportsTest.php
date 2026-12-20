<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Bookkeeping\Services\ApparelCoaSeederService;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

test('platform admin can view aggregated read-only reports and deep-dive across all organizations while owners remain isolated', function () {
    $this->seed(FashionOsCoreSeeder::class);

    $orgA = Organization::factory()->create(['name' => 'Butik Melati', 'slug' => 'butik-melati']);
    $orgB = Organization::factory()->create(['name' => 'Grosir Tanah Abang Jaya', 'slug' => 'grosir-jaya']);

    $ownerA = User::factory()->create(['organization_id' => $orgA->id]);
    $ownerA->assignRole(FashionRole::Owner->value);

    $ownerB = User::factory()->create(['organization_id' => $orgB->id]);
    $ownerB->assignRole(FashionRole::Owner->value);

    // Mass-assignment protection check: is_platform_admin cannot be mass-assigned
    $attemptedAdmin = User::query()->create([
        'organization_id' => $orgA->id,
        'name' => 'Mass Assign Attacker',
        'email' => 'attacker@example.test',
        'password' => Hash::make('password'),
        'is_platform_admin' => true,
    ]);
    expect($attemptedAdmin->isPlatformAdmin())->toBeFalse();

    // Create legitimate Platform Admin
    $admin = User::factory()->create(['organization_id' => $orgA->id]);
    $admin->forceFill(['is_platform_admin' => true])->save();

    $coaSeeder = app(ApparelCoaSeederService::class);
    $journalService = app(AutomatedJournalService::class);

    // Seed revenue in Org A (Rp 4.000.000 POS)
    app(TenantContext::class)->set($orgA->id, $ownerA->id);
    $coaSeeder->seedForOrganization($orgA->id);
    $journalService->recordSimpleSellerAction(
        organizationId: $orgA->id,
        actionType: 'pos_cash_sale',
        amountMinor: 4_000_000,
        paymentAccountCode: '1110',
        entryDate: Carbon::parse('2026-12-18'),
        description: 'Penjualan POS Butik Melati',
        userId: $ownerA->id,
    );

    // Seed revenue in Org B (Rp 6.000.000 Wholesale)
    app(TenantContext::class)->set($orgB->id, $ownerB->id);
    $coaSeeder->seedForOrganization($orgB->id);
    $journalService->recordSimpleSellerAction(
        organizationId: $orgB->id,
        actionType: 'wholesale_cash_sale',
        amountMinor: 6_000_000,
        paymentAccountCode: '1120',
        entryDate: Carbon::parse('2026-12-18'),
        description: 'Penjualan Grosir Jaya',
        userId: $ownerB->id,
    );
    app(TenantContext::class)->reset();

    // Owners are strictly forbidden from platform admin reports
    $this->actingAs($ownerA)->get('/admin/reports')->assertForbidden();
    $this->actingAs($ownerA)->get("/admin/reports/organizations/{$orgB->id}")->assertForbidden();
    $this->actingAs($ownerA)->get("/admin/reports/organizations/{$orgB->id}/export.csv")->assertForbidden();

    // Platform Admin can view overview aggregating both Org A + Org B (GMV = Rp 10.000.000)
    $this->actingAs($admin)
        ->get('/admin/reports?from=2026-12-01&to=2026-12-31')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/reports/index')
            ->where('overview.kpis.total_organizations', 2)
            ->where('overview.kpis.total_gmv_minor', 10_000_000)
        );

    // Platform Admin can deep-dive into Org B down to journals & users
    $this->actingAs($admin)
        ->get("/admin/reports/organizations/{$orgB->id}?from=2026-12-01&to=2026-12-31")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/reports/show')
            ->where('organization.name', 'Grosir Tanah Abang Jaya')
            ->where('financial.channel_breakdown.wholesale_offline_minor', 6_000_000)
            ->has('recentJournals', 1)
            ->has('users', 1)
        );

    // Platform Admin can export Org B CSV report
    $this->actingAs($admin)
        ->get("/admin/reports/organizations/{$orgB->id}/export.csv?from=2026-12-01&to=2026-12-31")
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
});
