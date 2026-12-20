<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use App\Modules\Security\Services\OwnerPinGuard;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Protects high-risk store actions (void POS receipt, stock shortage adjustment,
 * negotiated price below floor_price, credit limit override) with 6-digit Owner PIN
 * delegated to the centralized OwnerPinGuard OOP service.
 */
final class RequireOwnerPin
{
    public function __construct(
        private readonly OwnerPinGuard $pinGuard,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        /** @var User|null $user */
        $user = $request->user();

        if ($user === null || empty($user->organization_id)) {
            abort(401, 'Unauthenticated.');
        }

        $pin = (string) ($request->header('X-Owner-Pin') ?? $request->input('owner_pin', ''));
        $result = $this->pinGuard->verify($user, $pin, $request->ip());

        if (! $result['ok']) {
            $payload = [
                'message' => $result['message'],
                'code' => $result['code'],
            ];

            if (isset($result['retry_after'])) {
                $payload['retry_after'] = $result['retry_after'];
            }
            if (isset($result['attempts_remaining'])) {
                $payload['attempts_remaining'] = $result['attempts_remaining'];
            }

            return response()->json($payload, $result['status']);
        }

        $request->attributes->set('owner_pin_verified', true);

        return $next($request);
    }
}
