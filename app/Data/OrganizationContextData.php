<?php

declare(strict_types=1);

namespace App\Data;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
final class OrganizationContextData extends Data
{
    public function __construct(
        public string $id,
        public string $name,
        public string $slug,
        public string $currency,
        public bool $hasOwnerPin,
        public bool $marketplaceMode,
        public bool $wholesalePasarMode,
        public bool $garmentManufacturing,
        public bool $isReadOnlySubscription,
    ) {}
}
