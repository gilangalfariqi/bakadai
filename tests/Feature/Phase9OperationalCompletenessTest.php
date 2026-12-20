<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\ProductionOrder;
use App\Models\ProductStyle;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(FashionOsCoreSeeder::class);
});

it('allows owner to manage staff roles, blocks privilege escalation, and enforces cross-tenant isolation', function (): void {
    $orgA = Organization::query()->create(['name' => 'Atelier A', 'slug' => 'atelier-a']);
    $orgB = Organization::query()->create(['name' => 'Atelier B', 'slug' => 'atelier-b']);

    $ownerA = User::factory()->create([
        'organization_id' => $orgA->id,
        'password' => Hash::make('secret1234'),
    ]);
    $ownerA->assignRole(FashionRole::Owner->value);

    $managerA = User::factory()->create(['organization_id' => $orgA->id]);
    $managerA->assignRole(FashionRole::StoreManager->value);

    $cashierA = User::factory()->create(['organization_id' => $orgA->id]);
    $cashierA->assignRole(FashionRole::SalesPos->value);

    $staffB = User::factory()->create(['organization_id' => $orgB->id]);
    $staffB->assignRole(FashionRole::SalesPos->value);

    // Sales POS cannot open team settings
    $this->actingAs($cashierA)->get('/dashboard/settings/team')->assertForbidden();

    // Owner opens team settings & adds a new staff member
    $this->actingAs($ownerA)->get('/dashboard/settings/team')->assertOk();

    $this->actingAs($ownerA)
        ->post('/dashboard/settings/team', [
            'name' => 'Budi Gudang',
            'email' => 'budi.gudang@atelier.test',
            'password' => 'password123',
            'role' => FashionRole::WarehouseQc->value,
        ])
        ->assertRedirect();

    $newStaff = User::query()->where('email', 'budi.gudang@atelier.test')->firstOrFail();
    expect($newStaff->organization_id)->toBe($orgA->id);
    expect($newStaff->hasRole(FashionRole::WarehouseQc->value))->toBeTrue();

    // StoreManager cannot escalate a user to Owner
    $this->actingAs($managerA)
        ->post("/dashboard/settings/team/{$newStaff->id}/role", [
            'role' => FashionRole::Owner->value,
        ])
        ->assertForbidden();

    // Owner cannot downgrade themselves
    $this->actingAs($ownerA)
        ->post("/dashboard/settings/team/{$ownerA->id}/role", [
            'role' => FashionRole::SalesPos->value,
        ])
        ->assertSessionHasErrors('role');

    // Cross-tenant role update must return 404
    $this->actingAs($ownerA)
        ->post("/dashboard/settings/team/{$staffB->id}/role", [
            'role' => FashionRole::Finance->value,
        ])
        ->assertNotFound();
});

it('sets 6-digit owner pin with password check and enforces brute-force lockout after 5 wrong attempts', function (): void {
    $org = Organization::query()->create(['name' => 'Pin Store', 'slug' => 'pin-store']);
    $owner = User::factory()->create([
        'organization_id' => $org->id,
        'password' => Hash::make('ownerpass99'),
    ]);
    $owner->assignRole(FashionRole::Owner->value);

    // Wrong current password rejected
    $this->actingAs($owner)
        ->post('/dashboard/settings/owner-pin', [
            'owner_pin' => '654321',
            'current_password' => 'wrongpass',
        ])
        ->assertSessionHasErrors('current_password');

    // Valid password sets PIN
    $this->actingAs($owner)
        ->post('/dashboard/settings/owner-pin', [
            'owner_pin' => '654321',
            'current_password' => 'ownerpass99',
        ])
        ->assertRedirect();

    // Valid PIN verifies cleanly
    $this->actingAs($owner)
        ->postJson('/internal/owner-pin/verify', ['owner_pin' => '654321'])
        ->assertOk()
        ->assertJson(['verified' => true]);

    // 5 wrong attempts trigger 429 lockout on the 6th
    for ($i = 0; $i < 5; $i++) {
        $this->actingAs($owner)
            ->postJson('/internal/owner-pin/verify', ['owner_pin' => '000000'])
            ->assertStatus(403);
    }

    $this->actingAs($owner)
        ->postJson('/internal/owner-pin/verify', ['owner_pin' => '654321'])
        ->assertStatus(429)
        ->assertJson(['code' => 'OWNER_PIN_LOCKED']);
});

it('hides actual_unit_cogs_minor on production index from non-COGS roles like production_manager', function (): void {
    $org = Organization::query()->create(['name' => 'CMT Factory', 'slug' => 'cmt-factory']);
    $prodMgr = User::factory()->create(['organization_id' => $org->id]);
    $prodMgr->assignRole(FashionRole::ProductionManager->value);

    $wh = Warehouse::query()->create([
        'organization_id' => $org->id,
        'code' => 'WH-FG',
        'name' => 'Gudang FG',
        'type' => 'main_warehouse',
    ]);

    $style = ProductStyle::query()->create([
        'organization_id' => $org->id,
        'style_code' => 'CMT-01',
        'name' => 'Outer Linen',
        'category' => 'OUTER',
        'size_scale' => 'alpha_standard',
        'base_cost_minor' => 90000,
        'retail_price_minor' => 240000,
        'wholesale_price_minor' => 170000,
    ]);

    ProductionOrder::query()->create([
        'organization_id' => $org->id,
        'spk_number' => 'SPK-TEST-001',
        'product_style_id' => $style->id,
        'target_warehouse_id' => $wh->id,
        'status' => 'completed',
        'planned_qty' => 50,
        'actual_cut_qty' => 50,
        'cmt_rate_per_pcs_minor' => 30000,
        'actual_unit_cogs_minor' => 87500,
    ]);

    $this->actingAs($prodMgr)
        ->get('/dashboard/production')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('production/index')
            ->where('canViewCogs', false)
            ->where('orders.0.actual_unit_cogs_minor', null)
        );
});
