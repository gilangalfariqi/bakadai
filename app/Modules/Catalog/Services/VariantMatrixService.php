<?php

declare(strict_types=1);

namespace App\Modules\Catalog\Services;

use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\StyleColorway;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

final class VariantMatrixService
{
    public function __construct(
        private readonly SmartSkuGenerator $skuGenerator,
    ) {}

    /**
     * Idempotent 3D Matrix sync (Colorway x Size).
     * Never overwrites or destroys existing variants that may have historical stock_movements.
     *
     * @param  list<array{color_code: string, color_name: string, hex_code?: string|null}>  $colorways
     * @param  list<string>  $sizes
     * @return Collection<int, ProductVariant>
     */
    public function syncMatrix(
        ProductStyle $style,
        array $colorways,
        array $sizes,
        string $grade = 'A',
    ): Collection {
        return DB::transaction(function () use ($style, $colorways, $sizes, $grade): Collection {
            /** @var Collection<int, ProductVariant> $createdOrFound */
            $createdOrFound = collect();

            foreach ($colorways as $colorInput) {
                $colorCode = strtoupper(trim($colorInput['color_code']));

                $colorway = StyleColorway::query()->firstOrCreate(
                    [
                        'organization_id' => $style->organization_id,
                        'product_style_id' => $style->id,
                        'color_code' => $colorCode,
                    ],
                    [
                        'color_name' => trim($colorInput['color_name']),
                        'hex_code' => $colorInput['hex_code'] ?? '#1F2937',
                    ]
                );

                foreach ($sizes as $rawSize) {
                    $sizeCode = strtoupper(trim($rawSize));

                    $existing = ProductVariant::query()
                        ->where('organization_id', $style->organization_id)
                        ->where('product_style_id', $style->id)
                        ->where('style_colorway_id', $colorway->id)
                        ->where('size_code', $sizeCode)
                        ->where('grade', strtoupper($grade))
                        ->first();

                    if ($existing !== null) {
                        $createdOrFound->push($existing);

                        continue;
                    }

                    $sku = $this->skuGenerator->buildSku($style->style_code, $colorCode, $sizeCode, $grade);
                    $shortCode = $this->skuGenerator->buildUniqueShortCode(
                        $style->organization_id,
                        $style->style_code,
                        $colorCode,
                        $sizeCode
                    );
                    $barcode = $this->skuGenerator->buildUniqueEan13($style->organization_id, $sku);

                    $variant = ProductVariant::query()->create([
                        'organization_id' => $style->organization_id,
                        'product_style_id' => $style->id,
                        'style_colorway_id' => $colorway->id,
                        'sku' => $sku,
                        'short_code' => $shortCode,
                        'barcode' => $barcode,
                        'size_code' => $sizeCode,
                        'size_sort_order' => $this->skuGenerator->sizeSortOrder($style->size_scale, $sizeCode),
                        'is_core_size' => $this->skuGenerator->isCoreSize($style->size_scale, $sizeCode),
                        'grade' => strtoupper($grade),
                        'avg_unit_cost_minor' => $style->base_cost_minor,
                        'retail_price_minor' => $style->retail_price_minor,
                        'wholesale_price_minor' => $style->wholesale_price_minor,
                    ]);

                    $createdOrFound->push($variant);
                }
            }

            return $createdOrFound;
        });
    }
}
