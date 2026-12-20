<?php

declare(strict_types=1);

use App\Models\Organization;
use App\Modules\Analytics\Jobs\AggregateSkuDailyMetricsJob;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Nightly 01:00 WIB pre-aggregation of ABC x FSN, Broken Size, & Frozen Cash metrics per active tenant
Schedule::call(function (): void {
    Organization::query()->select('id')->chunkById(100, function ($organizations): void {
        foreach ($organizations as $org) {
            AggregateSkuDailyMetricsJob::dispatch($org->id, 30);
        }
    });
})->name('fos:aggregate-sku-daily-metrics')->dailyAt('01:00')->timezone('Asia/Jakarta')->withoutOverlapping();
