<?php

declare(strict_types=1);

namespace App\Modules\Tenancy\Concerns;

use App\Modules\Tenancy\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Defense-in-depth Eloquent Global Scope layered on top of PostgreSQL Forced RLS.
 *
 * @mixin Model
 */
trait BelongsToOrganization
{
    public static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope('organization', function (Builder $builder): void {
            $context = app(TenantContext::class);

            if ($context->isBypassingRls()) {
                return;
            }

            $orgId = $context->organizationId();

            if ($orgId !== null && $orgId !== '') {
                $builder->where($builder->qualifyColumn('organization_id'), $orgId);
            } else {
                // Fail-closed: if no tenant context is active, return 0 rows.
                $builder->whereRaw('1 = 0');
            }
        });

        static::creating(function (Model $model): void {
            if (empty($model->getAttribute('organization_id'))) {
                $orgId = app(TenantContext::class)->organizationId();

                if ($orgId !== null && $orgId !== '') {
                    $model->setAttribute('organization_id', $orgId);
                }
            }
        });
    }
}
