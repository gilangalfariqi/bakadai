<?php

declare(strict_types=1);

namespace App\Modules\Geo\Services;

use App\Models\ProductStyle;

final class FashionGeoService
{
    /**
     * Generates Schema.org ProductGroup JSON-LD with variesBy (size, color) & MerchantReturnPolicy
     * for AI Shopping visibility (ChatGPT Shopping, Gemini, Perplexity).
     *
     * @return array<string, mixed>
     */
    public function generateProductGroupJsonLd(ProductStyle $style, string $brandName, string $baseUrl): array
    {
        $style->loadMissing(['variants.colorway']);

        return [
            '@context' => 'https://schema.org/',
            '@type' => 'ProductGroup',
            'name' => $style->name,
            'productGroupID' => $style->style_code,
            'brand' => ['@type' => 'Brand', 'name' => $brandName],
            'variesBy' => [
                'https://schema.org/size',
                'https://schema.org/color',
            ],
            'hasVariant' => $style->variants->map(fn ($v): array => [
                '@type' => 'Product',
                'sku' => $v->sku,
                'gtin13' => $v->barcode,
                'name' => "{$style->name} - {$v->colorway->color_name} / {$v->size_code}",
                'color' => $v->colorway->color_name,
                'size' => $v->size_code,
                'offers' => [
                    '@type' => 'Offer',
                    'url' => rtrim($baseUrl, '/')."/passport/{$v->sku}",
                    'priceCurrency' => 'IDR',
                    'price' => (string) $v->retail_price_minor,
                    'availability' => 'https://schema.org/InStock',
                    'hasMerchantReturnPolicy' => [
                        '@type' => 'MerchantReturnPolicy',
                        'returnPolicyCategory' => 'https://schema.org/MerchantReturnFiniteReturnWindow',
                        'merchantReturnDays' => 14,
                    ],
                ],
            ])->values()->all(),
        ];
    }

    /**
     * Audits product HTML for critical Fashion GEO structured attributes.
     *
     * @return array{score: int, recommendations: list<string>}
     */
    public function auditHtmlSchema(string $html): array
    {
        $score = 100;
        $recommendations = [];

        if (! str_contains($html, 'ProductGroup') || ! str_contains($html, 'variesBy')) {
            $score -= 35;
            $recommendations[] = 'Tambahkan JSON-LD Schema.org ProductGroup dengan variesBy (size, color) agar AI Shopping memahami varian ukuran.';
        }

        if (! str_contains($html, '"material"')) {
            $score -= 25;
            $recommendations[] = 'Sertakan properti "material" kain secara tekstual (bukan hanya di gambar JPG).';
        }

        if (! str_contains($html, 'MerchantReturnPolicy')) {
            $score -= 25;
            $recommendations[] = 'Tambahkan MerchantReturnPolicy (kebijakan tukar ukuran) untuk meningkatkan kepercayaan rekomendasi AI.';
        }

        if (stripos($html, 'size chart') === false && stripos($html, 'panduan ukuran') === false) {
            $score -= 15;
            $recommendations[] = 'Tambahkan tabel panduan ukuran (Size Chart) dalam format HTML tekstual.';
        }

        return [
            'score' => max(0, $score),
            'recommendations' => $recommendations,
        ];
    }

    /**
     * Classifies Indonesian buyer reviews into true_to_size / runs_small / runs_large
     * and raises a size_guide_alert if > 30% indicate sizing mismatch.
     *
     * @param  list<string>  $reviews
     * @return array{total: int, true_to_size: int, runs_small: int, runs_large: int, runs_small_pct: float, size_guide_alert: bool, verdict: string}
     */
    public function classifyFitFeedback(array $reviews): array
    {
        $trueToSize = 0;
        $runsSmall = 0;
        $runsLarge = 0;

        foreach ($reviews as $text) {
            $lower = strtolower($text);
            if (preg_match('/kekecilan|sempit|ketat|kecil banget|upsize/i', $lower)) {
                $runsSmall++;
            } elseif (preg_match('/kebesaran|longgar|kegedean|downsize/i', $lower)) {
                $runsLarge++;
            } else {
                $trueToSize++;
            }
        }

        $total = max(1, count($reviews));
        $runsSmallPct = round(($runsSmall / $total) * 100, 1);
        $runsLargePct = round(($runsLarge / $total) * 100, 1);
        $alert = $runsSmallPct > 30.0 || $runsLargePct > 30.0;

        $verdict = match (true) {
            $runsSmallPct > 30.0 => 'runs_small — Sarankan pembeli upsize 1 ukuran di Size Guide & Passport',
            $runsLargePct > 30.0 => 'runs_large — Sarankan pembeli downsize 1 ukuran di Size Guide & Passport',
            default => 'true_to_size — Ukuran konsisten sesuai panduan',
        };

        return [
            'total' => count($reviews),
            'true_to_size' => $trueToSize,
            'runs_small' => $runsSmall,
            'runs_large' => $runsLarge,
            'runs_small_pct' => $runsSmallPct,
            'size_guide_alert' => $alert,
            'verdict' => $verdict,
        ];
    }
}
