<?php

declare(strict_types=1);

namespace App\Modules\Catalog\Services;

use App\Models\ProductVariant;
use Illuminate\Support\Str;

final class SmartSkuGenerator
{
    /** @var array<string, array<int|string, int>> */
    private const SIZE_SCALES = [
        'alpha_standard' => [
            'XXS' => 10,
            'XS' => 20,
            'S' => 30,
            'M' => 40,
            'L' => 50,
            'XL' => 60,
            'XXL' => 70,
            '3XL' => 80,
            '4XL' => 90,
        ],
        'numeric_bottoms' => [
            '26' => 10,
            '27' => 20,
            '28' => 30,
            '29' => 40,
            '30' => 50,
            '31' => 60,
            '32' => 70,
            '34' => 80,
            '36' => 90,
        ],
        'modest_allsize' => [
            'ALLSIZE' => 10,
            'PETITE' => 20,
            'JUMBO' => 30,
        ],
    ];

    /** @var array<string, list<string>> */
    private const CORE_SIZES = [
        'alpha_standard' => ['M', 'L'],
        'numeric_bottoms' => ['29', '30', '31'],
        'modest_allsize' => ['ALLSIZE'],
    ];

    public function buildSku(string $styleCode, string $colorCode, string $sizeCode, string $grade = 'A'): string
    {
        $cleanStyle = $this->sanitizeSegment($styleCode);
        $cleanColor = $this->sanitizeSegment($colorCode);
        $cleanSize = $this->sanitizeSegment($sizeCode);

        $sku = "{$cleanStyle}-{$cleanColor}-{$cleanSize}";

        if (strtoupper($grade) === 'B') {
            $sku .= '-GRB';
        }

        return $sku;
    }

    public function buildUniqueShortCode(string $organizationId, string $styleCode, string $colorCode, string $sizeCode): string
    {
        $digits = preg_replace('/\D+/', '', $styleCode) ?: '';
        $styleTag = $digits !== ''
            ? str_pad(substr($digits, -2), 2, '0', STR_PAD_LEFT)
            : strtoupper(substr($this->sanitizeSegment($styleCode), 0, 2));

        $colorTag = strtoupper(substr($this->sanitizeSegment($colorCode), 0, 2));
        $sizeTag = strtoupper(substr($this->sanitizeSegment($sizeCode), 0, 3));

        $base = "#{$styleTag}{$colorTag}{$sizeTag}";
        $candidate = $base;
        $suffix = 1;

        while (ProductVariant::query()
            ->where('organization_id', $organizationId)
            ->where('short_code', $candidate)
            ->exists()) {
            $candidate = "{$base}{$suffix}";
            $suffix++;
        }

        return $candidate;
    }

    /**
     * Generates a valid 13-digit internal EAN-13 barcode (prefix "20" + 10 digits + Mod-10 checksum).
     */
    public function buildUniqueEan13(string $organizationId, string $seed): string
    {
        $attempt = 0;

        do {
            $hash = crc32("{$organizationId}|{$seed}|{$attempt}");
            $tenDigits = str_pad((string) (abs($hash) % 10_000_000_000), 10, '0', STR_PAD_LEFT);
            $base12 = '20'.$tenDigits;
            $barcode = $base12.$this->ean13Checksum($base12);
            $attempt++;
        } while (ProductVariant::query()
            ->where('organization_id', $organizationId)
            ->where('barcode', $barcode)
            ->exists());

        return $barcode;
    }

    public function ean13Checksum(string $digits12): string
    {
        $sum = 0;

        for ($i = 0; $i < 12; $i++) {
            $digit = (int) $digits12[$i];
            $sum += ($i % 2 === 0) ? $digit : ($digit * 3);
        }

        return (string) ((10 - ($sum % 10)) % 10);
    }

    public function sizeSortOrder(string $sizeScale, string $sizeCode): int
    {
        $normalized = strtoupper(trim($sizeCode));

        return self::SIZE_SCALES[$sizeScale][$normalized] ?? 100;
    }

    public function isCoreSize(string $sizeScale, string $sizeCode): bool
    {
        $normalized = strtoupper(trim($sizeCode));

        return in_array($normalized, self::CORE_SIZES[$sizeScale] ?? ['M', 'L'], true);
    }

    private function sanitizeSegment(string $value): string
    {
        return Str::upper((string) preg_replace('/[^A-Za-z0-9]+/', '', trim($value)));
    }
}
