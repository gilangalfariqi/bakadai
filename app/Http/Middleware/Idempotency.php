<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Modules\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

final class Idempotency
{
    private const TTL_SECONDS = 86400; // 24 hours

    public function __construct(
        private readonly TenantContext $tenantContext,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $idempotencyKey = $request->header('Idempotency-Key');

        if ($idempotencyKey === null || trim($idempotencyKey) === '' || $request->isMethodSafe()) {
            return $next($request);
        }

        $orgId = $this->tenantContext->organizationId() ?? 'guest';
        $cacheKey = sprintf(
            'fos:idempotency:%s:%s:%s',
            $orgId,
            sha1($request->method().'|'.$request->path()),
            hash('sha256', $idempotencyKey)
        );

        /** @var array{status: int, content: string, content_type: string}|null $cached */
        $cached = Cache::get($cacheKey);

        if ($cached !== null) {
            return response($cached['content'], $cached['status'])
                ->header('Content-Type', $cached['content_type'])
                ->header('X-Idempotent-Replay', 'true');
        }

        $response = $next($request);

        if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300) {
            Cache::put($cacheKey, [
                'status' => $response->getStatusCode(),
                'content' => (string) $response->getContent(),
                'content_type' => (string) $response->headers->get('Content-Type', 'application/json'),
            ], self::TTL_SECONDS);
        }

        return $response;
    }
}
