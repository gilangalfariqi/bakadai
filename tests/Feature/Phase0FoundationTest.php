<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Authorization\FeatureFlags;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Tenancy\Middleware\SetJobTenantContext;
use App\Modules\Tenancy\TenantContext;
use Database\Seeders\FashionOsCoreSeeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;

test('tenant context is fail-closed and isolates subscriptions across organizations', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $plan = Plan::query()->where('code', 'starter')->firstOrFail();

    $orgA = Organization::factory()->create(['name' => 'Batik Nusantara']);
    $orgB = Organization::factory()->create(['name' => 'Streetwear Bandung']);

    /** @var TenantContext $context */
    $context = app(TenantContext::class);

    $context->set($orgA->id);
    $subA = Subscription::query()->create([
        'plan_id' => $plan->id,
        'status' => Subscription::STATUS_ACTIVE,
    ]);

    $context->set($orgB->id);
    $subB = Subscription::query()->create([
        'plan_id' => $plan->id,
        'status' => Subscription::STATUS_TRIAL,
    ]);

    // Fail-closed when reset
    $context->reset();
    expect(Subscription::query()->count())->toBe(0);

    // Scoped to Org A cannot see Org B
    $context->set($orgA->id);
    expect(Subscription::query()->count())->toBe(1);
    expect(Subscription::query()->find($subA->id))->not->toBeNull();
    expect(Subscription::query()->find($subB->id))->toBeNull();

    // runAsSystem temporarily bypasses and strictly restores Org A context even on exception
    $totalInSystem = $context->runAsSystem(fn (): int => Subscription::query()->count());
    expect($totalInSystem)->toBe(2);
    expect($context->organizationId())->toBe($orgA->id);
    expect($context->isBypassingRls())->toBeFalse();

    try {
        $context->runAsSystem(function (): void {
            throw new RuntimeException('Simulated system error');
        });
    } catch (RuntimeException) {
        // expected
    }
    expect($context->isBypassingRls())->toBeFalse();
    expect($context->organizationId())->toBe($orgA->id);
});

test('horizon job middleware scopes tenant context and resets fail-closed in finally', function () {
    $this->seed(FashionOsCoreSeeder::class);
    $plan = Plan::query()->where('code', 'starter')->firstOrFail();

    $orgA = Organization::factory()->create();
    $orgB = Organization::factory()->create();

    /** @var TenantContext $context */
    $context = app(TenantContext::class);
    $context->set($orgA->id);
    Subscription::query()->create(['plan_id' => $plan->id, 'status' => Subscription::STATUS_ACTIVE]);
    $context->set($orgB->id);
    Subscription::query()->create(['plan_id' => $plan->id, 'status' => Subscription::STATUS_ACTIVE]);
    $context->reset();

    $job = new class($orgA->id)
    {
        public function __construct(public string $organizationId) {}
    };

    $middleware = new SetJobTenantContext;
    $seenCount = -1;

    $middleware->handle($job, function () use (&$seenCount, $context, $orgA): void {
        expect($context->organizationId())->toBe($orgA->id);
        $seenCount = Subscription::query()->count();
    });

    expect($seenCount)->toBe(1);
    expect($context->organizationId())->toBeNull();
    expect(Subscription::query()->count())->toBe(0);
});

test('owner pin middleware enforces 6-digit pin and locks out after 5 failed attempts', function () {
    Route::middleware(['web', 'auth', 'owner.pin'])
        ->post('/_test/sensitive-action', fn () => response()->json(['ok' => true]));

    $org = Organization::factory()->create([
        'owner_pin_hash' => Hash::make('654321'),
    ]);

    $user = User::factory()->create(['organization_id' => $org->id]);

    // 5 wrong attempts
    for ($i = 1; $i <= 5; $i++) {
        $this->actingAs($user)
            ->postJson('/_test/sensitive-action', ['owner_pin' => '000000'])
            ->assertStatus(403)
            ->assertJsonPath('code', 'OWNER_PIN_INVALID');
    }

    // 6th attempt must be rate-limited (429) even with correct PIN
    $this->actingAs($user)
        ->postJson('/_test/sensitive-action', ['owner_pin' => '654321'])
        ->assertStatus(429)
        ->assertJsonPath('code', 'OWNER_PIN_LOCKED');

    // Fresh user with valid PIN succeeds
    $user2 = User::factory()->create(['organization_id' => $org->id]);
    $this->actingAs($user2)
        ->withHeader('X-Owner-Pin', '654321')
        ->postJson('/_test/sensitive-action')
        ->assertOk()
        ->assertJson(['ok' => true]);
});

test('idempotency middleware replays cached response for duplicate client keys', function () {
    $counter = 0;

    Route::middleware(['web', 'auth', 'idempotent'])
        ->post('/_test/idempotent-pos', function () use (&$counter) {
            $counter++;

            return response()->json(['seq' => $counter], 201);
        });

    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);

    $first = $this->actingAs($user)
        ->withHeader('Idempotency-Key', 'pos-offline-uuid-001')
        ->postJson('/_test/idempotent-pos');

    $first->assertStatus(201)->assertJson(['seq' => 1]);

    $second = $this->actingAs($user)
        ->withHeader('Idempotency-Key', 'pos-offline-uuid-001')
        ->postJson('/_test/idempotent-pos');

    $second->assertStatus(201)
        ->assertHeader('X-Idempotent-Replay', 'true')
        ->assertJson(['seq' => 1]);

    expect($counter)->toBe(1);
});

test('core seeder, pennant feature flags, 9 fashion roles, and master stock enum work correctly', function () {
    $this->seed(FashionOsCoreSeeder::class);

    expect(Plan::query()->count())->toBe(3);

    $org = Organization::factory()->create([
        'settings' => [
            'modes' => [
                FeatureFlags::MARKETPLACE_MODE => true,
                FeatureFlags::WHOLESALE_PASAR_MODE => true,
                FeatureFlags::GARMENT_MANUFACTURING => false,
            ],
        ],
    ]);

    $flags = FeatureFlags::activeFor($org);
    expect($flags['marketplace_mode'])->toBeTrue();
    expect($flags['wholesale_pasar_mode'])->toBeTrue();
    expect($flags['garment_manufacturing'])->toBeFalse();

    // Restricted COGS/Profit visibility per role
    expect(FashionRole::Owner->canViewCogsAndProfit())->toBeTrue();
    expect(FashionRole::Finance->canViewCogsAndProfit())->toBeTrue();
    expect(FashionRole::SalesPos->canViewCogsAndProfit())->toBeFalse();
    expect(FashionRole::WarehouseQc->canViewCogsAndProfit())->toBeFalse();

    // Master StockMovementType enum checks
    expect(StockMovementType::InSupplierPo->recalculatesMovingAverage())->toBeTrue();
    expect(StockMovementType::InTransferBranch->recalculatesMovingAverage())->toBeFalse();
    expect(StockMovementType::OutEndorseSample->isOutbound())->toBeTrue();
    expect(StockMovementType::OutProductionIssue->isOutbound())->toBeTrue();
    expect(StockMovementType::OutTransitDiscrepancy->isOutbound())->toBeTrue();
});
