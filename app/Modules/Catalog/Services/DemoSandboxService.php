<?php

declare(strict_types=1);

namespace App\Modules\Catalog\Services;

use App\Models\BundleItem;
use App\Models\Collection;
use App\Models\Organization;
use App\Models\ProductBundle;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesChannel;
use Illuminate\Support\Facades\DB;

final class DemoSandboxService
{
    public function __construct(
        private readonly VariantMatrixService $matrixService,
    ) {}

    /**
     * Populates a realistic Indonesian fashion store catalog ("Nusantara Atelier")
     * in < 1 second so new sellers can test 3D SKU Matrix & Bundles immediately.
     *
     * @return array{styles: int, variants: int, bundles: int, channels: int}
     */
    public function seedForOrganization(Organization $organization): array
    {
        return DB::transaction(function () use ($organization): array {
            $orgId = $organization->id;

            $channels = [
                ['channel_type' => 'shopee', 'account_name' => 'Shopee Mall Utama', 'default_admin_fee_bps' => 850],
                ['channel_type' => 'tiktok_shop', 'account_name' => 'TikTok Shop Live', 'default_admin_fee_bps' => 900],
                ['channel_type' => 'pos_store', 'account_name' => 'Butik & Kasir Toko', 'default_admin_fee_bps' => 0],
            ];

            foreach ($channels as $ch) {
                SalesChannel::query()->firstOrCreate(
                    [
                        'organization_id' => $orgId,
                        'channel_type' => $ch['channel_type'],
                        'account_name' => $ch['account_name'],
                    ],
                    ['default_admin_fee_bps' => $ch['default_admin_fee_bps'], 'is_active' => true]
                );
            }

            $collection = Collection::query()->firstOrCreate(
                ['organization_id' => $orgId, 'code' => 'RY27'],
                ['name' => 'Koleksi Raya 2027', 'season_year' => '2027', 'status' => 'active']
            );

            $styleDefinitions = [
                [
                    'style_code' => 'KLM-RY27-001',
                    'name' => 'Kemeja Linen Oversize Nusantara',
                    'category' => 'KEMEJA',
                    'size_scale' => 'alpha_standard',
                    'base_cost_minor' => 115_000,
                    'retail_price_minor' => 289_000,
                    'wholesale_price_minor' => 210_000,
                    'colorways' => [
                        ['color_code' => 'SGE', 'color_name' => 'Sage Green', 'hex_code' => '#7C9082'],
                        ['color_code' => 'WHT', 'color_name' => 'Broken White', 'hex_code' => '#F3F1EC'],
                        ['color_code' => 'NVY', 'color_name' => 'Midnight Navy', 'hex_code' => '#1E293B'],
                    ],
                    'sizes' => ['S', 'M', 'L', 'XL'],
                ],
                [
                    'style_code' => 'GMS-RY27-002',
                    'name' => 'Gamis Crinkle Airflow Seruni',
                    'category' => 'GAMIS',
                    'size_scale' => 'alpha_standard',
                    'base_cost_minor' => 98_000,
                    'retail_price_minor' => 249_000,
                    'wholesale_price_minor' => 175_000,
                    'colorways' => [
                        ['color_code' => 'MOC', 'color_name' => 'Mocha Earth', 'hex_code' => '#8B6F5C'],
                        ['color_code' => 'BLK', 'color_name' => 'Jet Black', 'hex_code' => '#18181B'],
                    ],
                    'sizes' => ['S', 'M', 'L', 'XL'],
                ],
            ];

            $totalVariants = 0;
            /** @var list<ProductVariant> $sampleVariantsForBundle */
            $sampleVariantsForBundle = [];

            foreach ($styleDefinitions as $def) {
                $style = ProductStyle::query()->firstOrCreate(
                    ['organization_id' => $orgId, 'style_code' => $def['style_code']],
                    [
                        'collection_id' => $collection->id,
                        'name' => $def['name'],
                        'category' => $def['category'],
                        'size_scale' => $def['size_scale'],
                        'base_cost_minor' => $def['base_cost_minor'],
                        'retail_price_minor' => $def['retail_price_minor'],
                        'wholesale_price_minor' => $def['wholesale_price_minor'],
                        'status' => 'active',
                    ]
                );

                $variants = $this->matrixService->syncMatrix($style, $def['colorways'], $def['sizes']);
                $totalVariants += $variants->count();

                $firstVariant = $variants->first();
                if ($firstVariant instanceof ProductVariant) {
                    $sampleVariantsForBundle[] = $firstVariant;
                }
            }

            $bundle = ProductBundle::query()->firstOrCreate(
                ['organization_id' => $orgId, 'bundle_sku' => 'BND-COUPLE-RY27'],
                [
                    'short_code' => '#BD01',
                    'name' => 'Paket Couple Raya (Kemeja Linen + Gamis Seruni)',
                    'bundle_price_minor' => 499_000,
                    'is_active' => true,
                ]
            );

            foreach ($sampleVariantsForBundle as $variant) {
                BundleItem::query()->firstOrCreate(
                    [
                        'organization_id' => $orgId,
                        'product_bundle_id' => $bundle->id,
                        'product_variant_id' => $variant->id,
                    ],
                    ['qty_per_bundle' => 1]
                );
            }

            return [
                'styles' => count($styleDefinitions),
                'variants' => $totalVariants,
                'bundles' => 1,
                'channels' => count($channels),
            ];
        });
    }
}
