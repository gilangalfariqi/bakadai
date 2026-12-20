<?php

declare(strict_types=1);

namespace App\Modules\Tenancy\Middleware;

use App\Modules\Tenancy\TenantContext;
use Closure;

/**
 * Queue / Laravel Horizon Job Middleware to safely scope PostgreSQL RLS per async job.
 * Any tenant job using this middleware must expose a public string $organizationId property.
 */
final class SetJobTenantContext
{
    public function handle(object $job, Closure $next): void
    {
        /** @var TenantContext $context */
        $context = app(TenantContext::class);

        $orgId = property_exists($job, 'organizationId') ? (string) $job->organizationId : '';
        $userId = property_exists($job, 'userId') && $job->userId !== null ? (string) $job->userId : null;

        try {
            if ($orgId !== '') {
                $context->set($orgId, $userId);
            } else {
                $context->reset();
            }

            $next($job);
        } finally {
            $context->reset();
        }
    }
}
