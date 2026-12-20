<?php

declare(strict_types=1);

namespace App\Modules\Catalog\Services;

use App\Models\MarketplaceImportBatch;
use App\Models\MarketplaceSkuMap;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesChannel;
use Illuminate\Support\Str;
use Spatie\SimpleExcel\SimpleExcelReader;

final class MarketplaceCatalogImporter
{
    public function __construct(
        private readonly VariantMatrixService $matrixService,
    ) {}

    /**
     * Streaming Excel/CSV import using OpenSpout (spatie/simple-excel) with flexible column mapping.
     *
     * @param  array{style_code?: string, style_name: string, color_name: string, size_code: string, retail_price: string, base_cost?: string, external_sku?: string}  $columnMap
     */
    public function importFile(
        string $organizationId,
        string $filePath,
        string $originalFileName,
        array $columnMap,
        ?SalesChannel $channel = null,
        ?string $userId = null,
    ): MarketplaceImportBatch {
        $batch = MarketplaceImportBatch::query()->create([
            'organization_id' => $organizationId,
            'sales_channel_id' => $channel?->id,
            'file_name' => $originalFileName,
            'status' => 'pending',
            'imported_by' => $userId,
        ]);

        $totalRows = 0;
        $stylesSeen = [];
        $variantsCount = 0;
        /** @var list<string> $errors */
        $errors = [];

        try {
            $reader = SimpleExcelReader::create($filePath);

            $reader->getRows()->each(function (array $row) use (
                $organizationId,
                $columnMap,
                $channel,
                &$totalRows,
                &$stylesSeen,
                &$variantsCount,
                &$errors,
            ): void {
                $totalRows++;

                $styleName = trim((string) ($row[$columnMap['style_name']] ?? ''));
                $colorName = trim((string) ($row[$columnMap['color_name']] ?? 'Default'));
                $sizeCode = strtoupper(trim((string) ($row[$columnMap['size_code']] ?? 'ALLSIZE')));
                $retailPrice = $this->parseRupiahMinor($row[$columnMap['retail_price']] ?? 0);
                $baseCost = isset($columnMap['base_cost'])
                    ? $this->parseRupiahMinor($row[$columnMap['base_cost']] ?? 0)
                    : 0;
                $externalSku = isset($columnMap['external_sku'])
                    ? trim((string) ($row[$columnMap['external_sku']] ?? ''))
                    : '';

                if ($styleName === '') {
                    $errors[] = "Row {$totalRows}: Nama produk kosong.";

                    return;
                }

                $rawStyleCode = isset($columnMap['style_code'])
                    ? trim((string) ($row[$columnMap['style_code']] ?? ''))
                    : '';

                $styleCode = $rawStyleCode !== ''
                    ? strtoupper((string) preg_replace('/[^A-Za-z0-9-]+/', '', $rawStyleCode))
                    : 'IMP-'.strtoupper(substr(Str::slug($styleName, ''), 0, 6)).'-'.str_pad((string) (count($stylesSeen) + 1), 2, '0', STR_PAD_LEFT);

                /** @var ProductStyle $style */
                $style = ProductStyle::query()->firstOrCreate(
                    [
                        'organization_id' => $organizationId,
                        'style_code' => $styleCode,
                    ],
                    [
                        'name' => $styleName,
                        'category' => 'APPAREL',
                        'size_scale' => $sizeCode === 'ALLSIZE' ? 'modest_allsize' : 'alpha_standard',
                        'base_cost_minor' => $baseCost,
                        'retail_price_minor' => $retailPrice,
                        'wholesale_price_minor' => (int) round($retailPrice * 0.8),
                        'status' => 'active',
                    ]
                );

                $stylesSeen[$style->id] = true;

                $colorCode = strtoupper(substr((string) preg_replace('/[^A-Za-z0-9]+/', '', $colorName), 0, 3)) ?: 'DEF';

                $variants = $this->matrixService->syncMatrix(
                    style: $style,
                    colorways: [[
                        'color_code' => $colorCode,
                        'color_name' => $colorName !== '' ? $colorName : 'Default',
                    ]],
                    sizes: [$sizeCode !== '' ? $sizeCode : 'ALLSIZE'],
                );

                /** @var ProductVariant|null $variant */
                $variant = $variants->first();
                if ($variant !== null) {
                    $variantsCount++;

                    if ($channel !== null && $externalSku !== '') {
                        MarketplaceSkuMap::query()->updateOrCreate(
                            [
                                'organization_id' => $organizationId,
                                'sales_channel_id' => $channel->id,
                                'external_platform_sku' => $externalSku,
                            ],
                            [
                                'product_variant_id' => $variant->id,
                            ]
                        );
                    }
                }
            });

            $batch->update([
                'status' => 'completed',
                'total_rows' => $totalRows,
                'imported_styles' => count($stylesSeen),
                'imported_variants' => $variantsCount,
                'error_summary_json' => $errors !== [] ? $errors : null,
                'completed_at' => now(),
            ]);
        } catch (\Throwable $e) {
            $batch->update([
                'status' => 'failed',
                'total_rows' => $totalRows,
                'error_summary_json' => [$e->getMessage()],
            ]);

            throw $e;
        }

        return $batch->fresh() ?? $batch;
    }

    private function parseRupiahMinor(mixed $value): int
    {
        if (is_int($value) || is_float($value)) {
            return (int) round((float) $value);
        }

        $digits = preg_replace('/[^\d]/', '', (string) $value);

        return $digits !== null && $digits !== '' ? (int) $digits : 0;
    }
}
