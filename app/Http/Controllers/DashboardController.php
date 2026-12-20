<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use App\Modules\Analytics\Services\StoreOverviewService;
use App\Modules\Authorization\Enums\FashionRole;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function index(Request $request, StoreOverviewService $overviewService): Response
    {
        /** @var User $user */
        $user = $request->user();
        $organization = $user->organization;

        if ($organization === null) {
            return Inertia::render('dashboard', [
                'needsOnboarding' => true,
                'canViewFinance' => true,
                'overview' => null,
            ]);
        }

        $canViewFinance = $this->canViewFinance($user);

        return Inertia::render('dashboard', [
            'needsOnboarding' => false,
            'canViewFinance' => $canViewFinance,
            'overview' => $overviewService->buildForOrganization($organization, $canViewFinance),
        ]);
    }

    private function canViewFinance(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }
}
