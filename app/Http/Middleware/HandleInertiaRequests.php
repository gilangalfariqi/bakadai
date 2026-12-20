<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Data\OrganizationContextData;
use App\Models\User;
use App\Modules\Authorization\FeatureFlags;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * @var string
     */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        /** @var User|null $user */
        $user = $request->user();
        $orgContext = null;

        if ($user !== null && $user->organization !== null) {
            $org = $user->organization;
            $flags = FeatureFlags::activeFor($org);
            $subscription = $org->subscription;

            $orgContext = new OrganizationContextData(
                id: $org->id,
                name: $org->name,
                slug: $org->slug,
                currency: $org->currency,
                hasOwnerPin: ! empty($org->owner_pin_hash),
                marketplaceMode: $flags['marketplace_mode'],
                wholesalePasarMode: $flags['wholesale_pasar_mode'],
                garmentManufacturing: $flags['garment_manufacturing'],
                isReadOnlySubscription: $subscription?->isReadOnly() ?? false,
            );
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim((string) $message), 'author' => trim((string) $author)],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'auth' => [
                'user' => $user,
                'organization' => $orgContext?->toArray(),
                'isPlatformAdmin' => $user?->isPlatformAdmin() ?? false,
            ],
        ];
    }
}
