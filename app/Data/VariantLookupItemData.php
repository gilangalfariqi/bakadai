<?php

declare(strict_types=1);

namespace App\Data;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
final class VariantLookupItemData extends Data
{
    public function __construct(
        public string $id,
        public string $sku,
        public string $shortCode,
        public string $barcode,
        public string $styleName,
        public string $colorName,
        public string $hexCode,
        public string $sizeCode,
        public bool $isCoreSize,
        public int $retailPriceMinor,
        public int $wholesalePriceMinor,
        /** Restricted field: strictly null for sales_pos / warehouse_qc roles */
        public ?int $avgUnitCostMinor,
    ) {}
}
