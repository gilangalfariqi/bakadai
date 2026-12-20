<?php

declare(strict_types=1);

namespace App\Providers;

use App\Modules\Authorization\FeatureFlags;
use App\Modules\Tenancy\TenantContext;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Laravel\Octane\Events\RequestTerminated;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Octane-safe scoped binding: automatically flushed per request
        $this->app->scoped(TenantContext::class, static fn (): TenantContext => new TenantContext);
    }

    public function boot(): void
    {
        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }

        FeatureFlags::register();

        if (class_exists(RequestTerminated::class)) {
            Event::listen(RequestTerminated::class, function (RequestTerminated $event): void {
                if ($event->sandbox->bound(TenantContext::class)) {
                    $event->sandbox->make(TenantContext::class)->reset();
                }
            });
        }
    }
}
