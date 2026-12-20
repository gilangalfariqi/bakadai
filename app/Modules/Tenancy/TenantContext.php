<?php

declare(strict_types=1);

namespace App\Modules\Tenancy;

use Illuminate\Support\Facades\DB;

/**
 * Octane-safe scoped tenant context.
 * Registered via $this->app->scoped(TenantContext::class, ...) — NEVER singleton or static!
 */
final class TenantContext
{
    private ?string $organizationId = null;

    private ?string $userId = null;

    private bool $rlsBypass = false;

    public function set(?string $organizationId, ?string $userId = null, bool $rlsBypass = false): void
    {
        $this->organizationId = $organizationId;
        $this->userId = $userId;
        $this->rlsBypass = $rlsBypass;

        $this->syncPostgresSession();
    }

    public function organizationId(): ?string
    {
        return $this->organizationId;
    }

    public function userId(): ?string
    {
        return $this->userId;
    }

    public function isBypassingRls(): bool
    {
        return $this->rlsBypass;
    }

    public function reset(): void
    {
        $this->organizationId = null;
        $this->userId = null;
        $this->rlsBypass = false;

        $this->syncPostgresSession();
    }

    /**
     * Execute a read-only/system operation (e.g. Public QR Garment Passport) with explicit RLS bypass,
     * restoring the prior context strictly in finally.
     *
     * @template TReturn
     *
     * @param  callable(): TReturn  $callback
     * @return TReturn
     */
    public function runAsSystem(callable $callback): mixed
    {
        $prevOrg = $this->organizationId;
        $prevUser = $this->userId;
        $prevBypass = $this->rlsBypass;

        try {
            $this->set($prevOrg, $prevUser, true);

            return $callback();
        } finally {
            $this->set($prevOrg, $prevUser, $prevBypass);
        }
    }

    private function syncPostgresSession(): void
    {
        $connection = DB::connection();

        if ($connection->getDriverName() !== 'pgsql') {
            return;
        }

        // Session-level (is_local = false) so it persists across autocommit statements
        // within this request/job, and is always cleared back to '' in reset()/finally.
        $connection->select(
            "SELECT set_config('app.organization_id', ?, false), set_config('app.user_id', ?, false), set_config('app.rls_bypass', ?, false)",
            [
                $this->organizationId ?? '',
                $this->userId ?? '',
                $this->rlsBypass ? 'true' : '',
            ]
        );
    }
}
