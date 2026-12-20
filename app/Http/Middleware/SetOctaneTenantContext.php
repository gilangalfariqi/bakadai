<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Modules\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class SetOctaneTenantContext
{
    public function __construct(
        private readonly TenantContext $tenantContext,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        try {
            if ($user !== null && ! empty($user->organization_id)) {
                $this->tenantContext->set(
                    organizationId: (string) $user->organization_id,
                    userId: (string) $user->getAuthIdentifier(),
                );
            } else {
                $this->tenantContext->reset();
            }

            return $next($request);
        } finally {
            // Mandatory fail-closed reset for persistent PDO connections in Laravel Octane / FrankenPHP
            $this->tenantContext->reset();
        }
    }
}
