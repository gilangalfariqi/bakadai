<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

final class TeamManagementController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($user->hasAnyRole([FashionRole::Owner->value, FashionRole::StoreManager->value]), 403);

        /** @var Organization|null $organization */
        $organization = Organization::query()->find($user->organization_id);

        $members = User::query()
            ->where('organization_id', $user->organization_id)
            ->with('roles')
            ->orderBy('name')
            ->get()
            ->map(function (User $member) use ($user): array {
                /** @var string|null $roleName */
                $roleName = $member->getRoleNames()->first();

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'role' => $roleName ?? FashionRole::SalesPos->value,
                    'is_self' => $member->id === $user->id,
                    'created_at' => $member->created_at?->toDateString(),
                ];
            });

        $roles = array_map(fn (FashionRole $role): array => [
            'value' => $role->value,
            'label' => $this->roleLabel($role),
            'can_view_cogs' => $role->canViewCogsAndProfit(),
        ], FashionRole::cases());

        return Inertia::render('settings/team', [
            'members' => $members,
            'roles' => $roles,
            'isOwner' => $user->hasRole(FashionRole::Owner->value),
            'hasOwnerPin' => $organization !== null && ! empty($organization->owner_pin_hash),
        ]);
    }

    public function storeMember(Request $request): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        abort_unless($actor->hasAnyRole([FashionRole::Owner->value, FashionRole::StoreManager->value]), 403);

        $allowedRoles = array_map(fn (FashionRole $r): string => $r->value, FashionRole::cases());

        /** @var array{name: string, email: string, password: string, role: string} $validated */
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'string', Rule::in($allowedRoles)],
        ]);

        if ($validated['role'] === FashionRole::Owner->value && ! $actor->hasRole(FashionRole::Owner->value)) {
            abort(403, 'Hanya Owner yang dapat menambahkan pengguna dengan role Owner.');
        }

        $member = User::query()->create([
            'organization_id' => $actor->organization_id,
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'email_verified_at' => now(),
        ]);

        Role::findOrCreate($validated['role'], 'web');
        $member->syncRoles([$validated['role']]);

        return back()->with('success', "Staf {$member->name} berhasil ditambahkan sebagai {$validated['role']}.");
    }

    public function updateRole(Request $request, User $member): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        abort_unless($actor->hasAnyRole([FashionRole::Owner->value, FashionRole::StoreManager->value]), 403);
        abort_unless($member->organization_id === $actor->organization_id, 404);

        $allowedRoles = array_map(fn (FashionRole $r): string => $r->value, FashionRole::cases());

        /** @var array{role: string} $validated */
        $validated = $request->validate([
            'role' => ['required', 'string', Rule::in($allowedRoles)],
        ]);

        if (
            ($validated['role'] === FashionRole::Owner->value || $member->hasRole(FashionRole::Owner->value))
            && ! $actor->hasRole(FashionRole::Owner->value)
        ) {
            abort(403, 'Hanya Owner yang dapat mengubah hak akses Owner.');
        }

        if ($member->id === $actor->id && $actor->hasRole(FashionRole::Owner->value) && $validated['role'] !== FashionRole::Owner->value) {
            return back()->withErrors(['role' => 'Owner tidak dapat menurunkan role dirinya sendiri.']);
        }

        Role::findOrCreate($validated['role'], 'web');
        $member->syncRoles([$validated['role']]);

        return back()->with('success', "Role {$member->name} diperbarui menjadi {$validated['role']}.");
    }

    public function updateOwnerPin(Request $request): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        abort_unless($actor->hasRole(FashionRole::Owner->value), 403, 'Hanya Owner yang dapat mengatur PIN 6-Digit.');

        /** @var array{owner_pin: string, current_password: string} $validated */
        $validated = $request->validate([
            'owner_pin' => ['required', 'regex:/^\d{6}$/'],
            'current_password' => ['required', 'string'],
        ]);

        if (! Hash::check($validated['current_password'], (string) $actor->password)) {
            return back()->withErrors(['current_password' => 'Password akun Owner tidak sesuai.']);
        }

        /** @var Organization|null $organization */
        $organization = Organization::query()->find($actor->organization_id);
        abort_if($organization === null, 404);

        $organization->update([
            'owner_pin_hash' => Hash::make($validated['owner_pin']),
        ]);

        return back()->with('success', 'PIN 6-Digit Owner berhasil diperbarui.');
    }

    public function verifyOwnerPin(): JsonResponse
    {
        return response()->json([
            'verified' => true,
            'message' => 'PIN Owner terverifikasi.',
        ]);
    }

    private function roleLabel(FashionRole $role): string
    {
        return match ($role) {
            FashionRole::Owner => 'Owner (Akses Penuh)',
            FashionRole::StoreManager => 'Store Manager',
            FashionRole::Merchandiser => 'Merchandiser / Katalog',
            FashionRole::WarehouseQc => 'Gudang & QC (Tanpa HPP)',
            FashionRole::SalesPos => 'Kasir POS / SPG (Tanpa HPP)',
            FashionRole::WholesaleCashier => 'Kasir Grosir Pasar (Tanpa HPP)',
            FashionRole::ProductionManager => 'Kepala Produksi CMT (Tanpa HPP)',
            FashionRole::Finance => 'Finance & Pembukuan',
            FashionRole::Auditor => 'Auditor Read-Only',
        };
    }
}
