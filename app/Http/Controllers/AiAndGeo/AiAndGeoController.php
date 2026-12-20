<?php

declare(strict_types=1);

namespace App\Http\Controllers\AiAndGeo;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\User;
use App\Modules\Geo\Services\FashionGeoService;
use App\Modules\Tenancy\TenantContext;
use App\Services\Ai\GeminiFashionAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class AiAndGeoController extends Controller
{
    public function index(FashionGeoService $geoService): Response
    {
        $firstStyle = ProductStyle::query()->with(['variants.colorway'])->first();
        $org = Organization::query()->first();

        $sampleJsonLd = $firstStyle !== null
            ? $geoService->generateProductGroupJsonLd($firstStyle, $org->name ?? 'Fashion OS', (string) config('app.url'))
            : null;

        return Inertia::render('ai-geo/index', [
            'sampleJsonLd' => $sampleJsonLd,
            'samplePassportCode' => $firstStyle?->variants->first()?->sku,
        ]);
    }

    public function ocrPackingList(Request $request, GeminiFashionAiService $aiService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validate([
            'image_base64' => ['nullable', 'string'],
        ]);

        $result = $aiService->ocrFabricPackingList(
            (string) $user->organization_id,
            (string) ($validated['image_base64'] ?? '')
        );

        return response()->json($result);
    }

    public function merchandisingCopilot(Request $request, GeminiFashionAiService $aiService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var array{description: string, segment: string, planned_qty: int, target_retail_price_minor: int} $validated */
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:500'],
            'segment' => ['required', 'string', 'max:120'],
            'planned_qty' => ['required', 'integer', 'min:10'],
            'target_retail_price_minor' => ['required', 'integer', 'min:1000'],
        ]);

        return response()->json($aiService->merchandisingCopilot(
            organizationId: (string) $user->organization_id,
            productDescription: $validated['description'],
            segment: $validated['segment'],
            plannedQty: $validated['planned_qty'],
            targetRetailPriceMinor: $validated['target_retail_price_minor'],
        ));
    }

    public function voiceOpnameParse(Request $request, GeminiFashionAiService $aiService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validate([
            'transcript' => ['required', 'string', 'max:2000'],
        ]);

        return response()->json([
            'items' => $aiService->parseVoiceOpname((string) $user->organization_id, (string) $validated['transcript']),
        ]);
    }

    public function auditFitFeedback(Request $request, FashionGeoService $geoService): JsonResponse
    {
        /** @var array{reviews: list<string>} $validated */
        $validated = $request->validate([
            'reviews' => ['required', 'array', 'min:1'],
            'reviews.*' => ['required', 'string'],
        ]);

        return response()->json($geoService->classifyFitFeedback($validated['reviews']));
    }

    /**
     * Public QR Digital Garment Passport (/passport/{code}).
     * Runs read-only via TenantContext::runAsSystem() and STRICTLY NEVER exposes COGS/HPP or supplier data!
     */
    public function publicPassport(string $code, TenantContext $tenantContext): Response
    {
        $payload = $tenantContext->runAsSystem(function () use ($code): array {
            /** @var ProductVariant $variant */
            $variant = ProductVariant::query()
                ->with(['style', 'colorway'])
                ->where('sku', $code)
                ->orWhere('barcode', $code)
                ->firstOrFail();

            $org = Organization::query()->find($variant->organization_id);

            return [
                'brand_name' => $org->name ?? 'Verified Fashion Brand',
                'authenticity_hash' => substr(hash('sha256', "{$variant->organization_id}|{$variant->id}|{$variant->sku}"), 0, 16),
                'sku' => $variant->sku,
                'style_name' => $variant->style->name,
                'style_code' => $variant->style->style_code,
                'category' => $variant->style->category,
                'color_name' => $variant->colorway->color_name,
                'hex_code' => $variant->colorway->hex_code,
                'size_code' => $variant->size_code,
                'retail_price_minor' => $variant->retail_price_minor,
                'care_guide' => [
                    'Cuci air dingin maksimal 30°C (gentle wash)',
                    'Jangan gunakan pemutih (do not bleach)',
                    'Setrika suhu sedang dari sisi dalam',
                ],
            ];
        });

        return Inertia::render('public/passport', $payload);
    }
}
