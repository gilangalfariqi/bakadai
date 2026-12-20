<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\SalesChannel;
use App\Models\Subscription;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Authorization\FeatureFlags;
use App\Modules\Catalog\Services\DemoSandboxService;
use App\Modules\Catalog\Services\MarketplaceCatalogImporter;
use App\Modules\Tenancy\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Pennant\Feature;

final class OnboardingController extends Controller
{
    public function show(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $organization = $user->organization;

        return Inertia::render('onboarding/store-profile', [
            'organization' => $organization ? [
                'id' => $organization->id,
                'name' => $organization->name,
                'has_owner_pin' => ! empty($organization->owner_pin_hash),
                'modes' => FeatureFlags::activeFor($organization),
            ] : null,
            'channels' => $organization
                ? SalesChannel::query()->orderBy('created_at')->get(['id', 'channel_type', 'account_name', 'default_admin_fee_bps', 'is_active'])
                : [],
        ]);
    }

    public function store(Request $request, TenantContext $tenantContext): RedirectResponse
    {
        /** @var array{store_name: string, owner_pin?: string|null, marketplace_mode: bool, wholesale_pasar_mode: bool, garment_manufacturing: bool} $validated */
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'max:120'],
            'owner_pin' => ['nullable', 'digits:6'],
            'marketplace_mode' => ['required', 'boolean'],
            'wholesale_pasar_mode' => ['required', 'boolean'],
            'garment_manufacturing' => ['required', 'boolean'],
        ]);

        /** @var User $user */
        $user = $request->user();

        DB::transaction(function () use ($user, $validated, $tenantContext): void {
            $modes = [
                FeatureFlags::MARKETPLACE_MODE => $validated['marketplace_mode'],
                FeatureFlags::WHOLESALE_PASAR_MODE => $validated['wholesale_pasar_mode'],
                FeatureFlags::GARMENT_MANUFACTURING => $validated['garment_manufacturing'],
            ];

            $organization = $user->organization;

            if ($organization === null) {
                $organization = Organization::query()->create([
                    'name' => $validated['store_name'],
                    'slug' => Str::slug($validated['store_name']).'-'.Str::lower(Str::random(5)),
                    'currency' => 'IDR',
                    'timezone' => 'Asia/Jakarta',
                    'owner_pin_hash' => ! empty($validated['owner_pin']) ? Hash::make($validated['owner_pin']) : null,
                    'settings' => ['modes' => $modes],
                ]);

                $user->update(['organization_id' => $organization->id]);
                $user->syncRoles([FashionRole::Owner->value]);

                $tenantContext->set($organization->id, $user->id);

                $starterPlan = Plan::query()->where('code', 'starter')->first();
                if ($starterPlan !== null) {
                    Subscription::query()->create([
                        'organization_id' => $organization->id,
                        'plan_id' => $starterPlan->id,
                        'status' => Subscription::STATUS_TRIAL,
                        'trial_ends_at' => now()->addDays(14),
                    ]);
                }
            } else {
                $settings = $organization->settings ?? [];
                $settings['modes'] = $modes;

                $updateData = [
                    'name' => $validated['store_name'],
                    'settings' => $settings,
                ];

                if (! empty($validated['owner_pin'])) {
                    $updateData['owner_pin_hash'] = Hash::make($validated['owner_pin']);
                }

                $organization->update($updateData);
            }

            // Purge Pennant cache for this org so new modes take effect immediately
            Feature::for($organization)->forget(FeatureFlags::all());
        });

        return to_route('catalog.styles.index')->with('success', 'Profil toko & mode usaha berhasil disimpan.');
    }

    public function activateDemoSandbox(Request $request, DemoSandboxService $demoSandboxService): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $organization = $user->organization;

        if ($organization === null) {
            return back()->withErrors(['store_name' => 'Simpan profil toko terlebih dahulu sebelum mengaktifkan Demo Sandbox.']);
        }

        $stats = $demoSandboxService->seedForOrganization($organization);

        return to_route('catalog.styles.index')->with(
            'success',
            "Demo Sandbox aktif: {$stats['styles']} artikel, {$stats['variants']} varian SKU, {$stats['bundles']} paket bundling, & {$stats['channels']} kanal."
        );
    }

    public function importMarketplace(Request $request, MarketplaceCatalogImporter $importer): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $organization = $user->organization;

        if ($organization === null) {
            abort(422, 'Organisasi belum dikonfigurasi.');
        }

        /** @var array{file: UploadedFile, sales_channel_id?: string|null, col_style_name: string, col_color_name: string, col_size_code: string, col_retail_price: string, col_style_code?: string|null, col_base_cost?: string|null, col_external_sku?: string|null} $validated */
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:10240'],
            'sales_channel_id' => ['nullable', 'uuid'],
            'col_style_name' => ['required', 'string'],
            'col_color_name' => ['required', 'string'],
            'col_size_code' => ['required', 'string'],
            'col_retail_price' => ['required', 'string'],
            'col_style_code' => ['nullable', 'string'],
            'col_base_cost' => ['nullable', 'string'],
            'col_external_sku' => ['nullable', 'string'],
        ]);

        $channel = ! empty($validated['sales_channel_id'])
            ? SalesChannel::query()->find($validated['sales_channel_id'])
            : null;

        /** @var UploadedFile $file */
        $file = $request->file('file');
        $storedPath = $file->store('imports/tmp');

        if ($storedPath === false) {
            return back()->withErrors(['file' => 'Gagal menyimpan file sementara.']);
        }

        $columnMap = array_filter([
            'style_code' => $validated['col_style_code'] ?? null,
            'style_name' => $validated['col_style_name'],
            'color_name' => $validated['col_color_name'],
            'size_code' => $validated['col_size_code'],
            'retail_price' => $validated['col_retail_price'],
            'base_cost' => $validated['col_base_cost'] ?? null,
            'external_sku' => $validated['col_external_sku'] ?? null,
        ], static fn (?string $val): bool => $val !== null && $val !== '');

        /** @var array{style_code?: string, style_name: string, color_name: string, size_code: string, retail_price: string, base_cost?: string, external_sku?: string} $typedMap */
        $typedMap = $columnMap;

        $batch = $importer->importFile(
            organizationId: $organization->id,
            filePath: storage_path('app/private/'.$storedPath),
            originalFileName: $file->getClientOriginalName(),
            columnMap: $typedMap,
            channel: $channel,
            userId: $user->id,
        );

        return to_route('catalog.styles.index')->with(
            'success',
            "Import selesai: {$batch->imported_styles} artikel & {$batch->imported_variants} varian SKU berhasil dimuat."
        );
    }
}
