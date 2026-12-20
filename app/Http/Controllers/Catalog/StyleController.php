<?php

declare(strict_types=1);

namespace App\Http\Controllers\Catalog;

use App\Data\VariantLookupItemData;
use App\Http\Controllers\Controller;
use App\Models\BundleItem;
use App\Models\ProductBundle;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Catalog\Services\VariantMatrixService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Picqer\Barcode\BarcodeGeneratorSVG;

final class StyleController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $canViewCogs = $this->canViewCogs($user);

        $styles = ProductStyle::query()
            ->with(['colorways', 'variants.colorway'])
            ->latest()
            ->get()
            ->map(function (ProductStyle $style) use ($canViewCogs): array {
                return [
                    'id' => $style->id,
                    'style_code' => $style->style_code,
                    'name' => $style->name,
                    'category' => $style->category,
                    'size_scale' => $style->size_scale,
                    'base_cost_minor' => $canViewCogs ? $style->base_cost_minor : null,
                    'retail_price_minor' => $style->retail_price_minor,
                    'wholesale_price_minor' => $style->wholesale_price_minor,
                    'status' => $style->status,
                    'colorways' => $style->colorways->map(fn ($c): array => [
                        'id' => $c->id,
                        'color_code' => $c->color_code,
                        'color_name' => $c->color_name,
                        'hex_code' => $c->hex_code,
                    ])->values(),
                    'variants' => $style->variants->map(fn (ProductVariant $v): array => [
                        'id' => $v->id,
                        'sku' => $v->sku,
                        'short_code' => $v->short_code,
                        'barcode' => $v->barcode,
                        'color_name' => $v->colorway->color_name ?? '-',
                        'hex_code' => $v->colorway->hex_code ?? '#1F2937',
                        'size_code' => $v->size_code,
                        'size_sort_order' => $v->size_sort_order,
                        'is_core_size' => $v->is_core_size,
                        'grade' => $v->grade,
                        'retail_price_minor' => $v->retail_price_minor,
                        'avg_unit_cost_minor' => $canViewCogs ? $v->avg_unit_cost_minor : null,
                    ])->values(),
                ];
            });

        $bundles = ProductBundle::query()
            ->with('items.variant.style')
            ->latest()
            ->get()
            ->map(fn (ProductBundle $b): array => [
                'id' => $b->id,
                'bundle_sku' => $b->bundle_sku,
                'short_code' => $b->short_code,
                'name' => $b->name,
                'bundle_price_minor' => $b->bundle_price_minor,
                'items' => $b->items->map(fn (BundleItem $item): array => [
                    'variant_id' => $item->product_variant_id,
                    'sku' => $item->variant->sku ?? '-',
                    'style_name' => $item->variant->style->name ?? '-',
                    'size_code' => $item->variant->size_code ?? '-',
                    'qty_per_bundle' => $item->qty_per_bundle,
                ])->values(),
            ]);

        return Inertia::render('catalog/styles', [
            'styles' => $styles,
            'bundles' => $bundles,
            'canViewCogs' => $canViewCogs,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var array{style_code: string, name: string, category: string, size_scale: string, base_cost_minor: int, retail_price_minor: int, wholesale_price_minor: int} $validated */
        $validated = $request->validate([
            'style_code' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:64'],
            'size_scale' => ['required', 'in:alpha_standard,numeric_bottoms,modest_allsize'],
            'base_cost_minor' => ['required', 'integer', 'min:0'],
            'retail_price_minor' => ['required', 'integer', 'min:0'],
            'wholesale_price_minor' => ['required', 'integer', 'min:0'],
        ]);

        ProductStyle::query()->create([
            ...$validated,
            'style_code' => strtoupper(trim($validated['style_code'])),
            'status' => 'active',
        ]);

        return back()->with('success', 'Artikel baru berhasil ditambahkan.');
    }

    public function generateMatrix(
        Request $request,
        ProductStyle $style,
        VariantMatrixService $matrixService,
    ): RedirectResponse {
        /** @var array{colorways: list<array{color_code: string, color_name: string, hex_code?: string|null}>, sizes: list<string>, grade?: string} $validated */
        $validated = $request->validate([
            'colorways' => ['required', 'array', 'min:1'],
            'colorways.*.color_code' => ['required', 'string', 'max:16'],
            'colorways.*.color_name' => ['required', 'string', 'max:80'],
            'colorways.*.hex_code' => ['nullable', 'string', 'max:16'],
            'sizes' => ['required', 'array', 'min:1'],
            'sizes.*' => ['required', 'string', 'max:16'],
            'grade' => ['nullable', 'in:A,B'],
        ]);

        $variants = $matrixService->syncMatrix(
            style: $style,
            colorways: $validated['colorways'],
            sizes: $validated['sizes'],
            grade: $validated['grade'] ?? 'A',
        );

        return back()->with('success', "Matriks SKU disinkronkan ({$variants->count()} varian siap scan).");
    }

    public function storeBundle(Request $request): RedirectResponse
    {
        /** @var array{bundle_sku: string, short_code: string, name: string, bundle_price_minor: int, items: list<array{product_variant_id: string, qty_per_bundle: int}>} $validated */
        $validated = $request->validate([
            'bundle_sku' => ['required', 'string', 'max:96'],
            'short_code' => ['required', 'string', 'max:24'],
            'name' => ['required', 'string', 'max:255'],
            'bundle_price_minor' => ['required', 'integer', 'min:0'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'uuid'],
            'items.*.qty_per_bundle' => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($validated): void {
            $bundle = ProductBundle::query()->create([
                'bundle_sku' => strtoupper(trim($validated['bundle_sku'])),
                'short_code' => strtoupper(trim($validated['short_code'])),
                'name' => $validated['name'],
                'bundle_price_minor' => $validated['bundle_price_minor'],
                'is_active' => true,
            ]);

            foreach ($validated['items'] as $item) {
                BundleItem::query()->create([
                    'product_bundle_id' => $bundle->id,
                    'product_variant_id' => $item['product_variant_id'],
                    'qty_per_bundle' => $item['qty_per_bundle'],
                ]);
            }
        });

        return back()->with('success', 'Paket bundling berhasil dibuat.');
    }

    public function lookup(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        if ($q === '') {
            return response()->json(['items' => []]);
        }

        /** @var User $user */
        $user = $request->user();
        $canViewCogs = $this->canViewCogs($user);

        $variants = ProductVariant::query()
            ->with(['style', 'colorway'])
            ->where(function ($query) use ($q): void {
                $query->where('barcode', $q)
                    ->orWhere('short_code', 'like', "{$q}%")
                    ->orWhere('sku', 'like', "%{$q}%")
                    ->orWhereHas('style', fn ($s) => $s->where('name', 'like', "%{$q}%"));
            })
            ->orderBy('size_sort_order')
            ->limit(25)
            ->get();

        $items = $variants->map(fn (ProductVariant $v): array => (new VariantLookupItemData(
            id: $v->id,
            sku: $v->sku,
            shortCode: $v->short_code,
            barcode: $v->barcode,
            styleName: $v->style->name ?? '',
            colorName: $v->colorway->color_name ?? '',
            hexCode: $v->colorway->hex_code ?? '#1F2937',
            sizeCode: $v->size_code,
            isCoreSize: $v->is_core_size,
            retailPriceMinor: $v->retail_price_minor,
            wholesalePriceMinor: $v->wholesale_price_minor,
            avgUnitCostMinor: $canViewCogs ? $v->avg_unit_cost_minor : null,
        ))->toArray())->values();

        return response()->json(['items' => $items]);
    }

    public function barcodeSvg(ProductVariant $variant): HttpResponse
    {
        $generator = new BarcodeGeneratorSVG;
        $svg = $generator->getBarcode($variant->barcode, $generator::TYPE_CODE_128, 2, 48);

        return response($svg, 200, [
            'Content-Type' => 'image/svg+xml',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    private function canViewCogs(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }
}
