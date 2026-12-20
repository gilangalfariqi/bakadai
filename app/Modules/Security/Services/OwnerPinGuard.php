<?php

declare(strict_types=1);

namespace App\Modules\Security\Services;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Single source of truth for 6-digit Owner PIN verification with brute-force lockout.
 * Shared across RequireOwnerPin middleware and POS checkout overrides so no endpoint
 * can bypass the 5-attempt / 15-minute lockout policy.
 */
final class OwnerPinGuard
{
    public const MAX_ATTEMPTS = 5;

    public const LOCKOUT_SECONDS = 900; // 15 minutes

    /**
     * @return array{ok: bool, status: int, code: string, message: string, retry_after?: int, attempts_remaining?: int}
     */
    public function verify(User $user, string $pin, ?string $ipAddress = null): array
    {
        $orgId = (string) $user->organization_id;

        if ($orgId === '') {
            return [
                'ok' => false,
                'status' => 401,
                'code' => 'UNAUTHENTICATED',
                'message' => 'Sesi organisasi tidak valid.',
            ];
        }

        $limiterKey = $this->limiterKey($orgId, (string) $user->getAuthIdentifier());

        if (RateLimiter::tooManyAttempts($limiterKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($limiterKey);

            Log::warning('Owner PIN lockout triggered', [
                'organization_id' => $orgId,
                'user_id' => $user->getAuthIdentifier(),
                'ip' => $ipAddress,
                'retry_after_seconds' => $seconds,
            ]);

            return [
                'ok' => false,
                'status' => 429,
                'code' => 'OWNER_PIN_LOCKED',
                'message' => "Terlalu banyak percobaan PIN Owner salah. Akses dikunci selama {$seconds} detik.",
                'retry_after' => $seconds,
            ];
        }

        if (! preg_match('/^\d{6}$/', $pin)) {
            RateLimiter::hit($limiterKey, self::LOCKOUT_SECONDS);

            return [
                'ok' => false,
                'status' => 403,
                'code' => 'OWNER_PIN_REQUIRED',
                'message' => 'Aksi sensitif ini membutuhkan PIN 6-Digit Owner yang valid.',
            ];
        }

        /** @var Organization|null $organization */
        $organization = Organization::query()->find($orgId);

        if ($organization === null || empty($organization->owner_pin_hash)) {
            return [
                'ok' => false,
                'status' => 422,
                'code' => 'OWNER_PIN_NOT_CONFIGURED',
                'message' => 'PIN 6-Digit Owner belum diatur pada pengaturan toko.',
            ];
        }

        if (! Hash::check($pin, (string) $organization->owner_pin_hash)) {
            RateLimiter::hit($limiterKey, self::LOCKOUT_SECONDS);
            $remaining = RateLimiter::remaining($limiterKey, self::MAX_ATTEMPTS);

            Log::notice('Invalid Owner PIN attempt', [
                'organization_id' => $orgId,
                'user_id' => $user->getAuthIdentifier(),
                'ip' => $ipAddress,
                'attempts_remaining' => $remaining,
            ]);

            return [
                'ok' => false,
                'status' => 403,
                'code' => 'OWNER_PIN_INVALID',
                'message' => "PIN Owner salah. Sisa percobaan: {$remaining}.",
                'attempts_remaining' => $remaining,
            ];
        }

        RateLimiter::clear($limiterKey);

        return [
            'ok' => true,
            'status' => 200,
            'code' => 'OWNER_PIN_VERIFIED',
            'message' => 'PIN Owner terverifikasi.',
        ];
    }

    private function limiterKey(string $organizationId, string $userId): string
    {
        return "owner_pin_attempt:{$organizationId}:{$userId}";
    }
}
