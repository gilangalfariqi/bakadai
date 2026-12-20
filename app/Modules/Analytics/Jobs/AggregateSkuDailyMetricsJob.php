<?php

declare(strict_types=1);

namespace App\Modules\Analytics\Jobs;

use App\Modules\Analytics\Services\InventoryAnalyticsService;
use App\Modules\Tenancy\Middleware\SetJobTenantContext;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

final class AggregateSkuDailyMetricsJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $organizationId,
        public int $windowDays = 30,
    ) {}

    /**
     * @return list<object>
     */
    public function middleware(): array
    {
        return [new SetJobTenantContext];
    }

    public function handle(InventoryAnalyticsService $analyticsService): void
    {
        $analyticsService->aggregateForOrganization($this->organizationId, $this->windowDays);
    }
}
