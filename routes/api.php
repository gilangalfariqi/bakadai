<?php

declare(strict_types=1);

use App\Http\Controllers\Api\N8nDailyDigestController;
use Illuminate\Support\Facades\Route;

// External machine-to-machine webhooks only (n8n, payment gateways).
// Internal SPA interactive endpoints live in routes/web.php (session + CSRF).
Route::get('/internal/n8n/daily-digest', N8nDailyDigestController::class)
    ->name('api.n8n.daily-digest');
