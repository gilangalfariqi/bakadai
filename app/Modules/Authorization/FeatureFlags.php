<?php

declare(strict_types=1);

namespace App\Modules\Authorization;

use App\Models\Organization;
use Laravel\Pennant\Feature;

/**
 * 3 Modular Business Mode Feature Flags (combinable per Organization via Laravel Pennant).
 */
final class FeatureFlags
{
    public const MARKETPLACE_MODE = 'marketplace-mode';

    public const WHOLESALE_PASAR_MODE = 'wholesale-pasar-mode';

    public const GARMENT_MANUFACTURING = 'garment-manufacturing';

    /**
     * @return list<string>
     */
    public static function all(): array
    {
        return [
            self::MARKETPLACE_MODE,
            self::WHOLESALE_PASAR_MODE,
            self::GARMENT_MANUFACTURING,
        ];
    }

    public static function register(): void
    {
        Feature::define(self::MARKETPLACE_MODE, fn (?Organization $org): bool => (bool) ($org?->settings['modes'][self::MARKETPLACE_MODE] ?? true));

        Feature::define(self::WHOLESALE_PASAR_MODE, fn (?Organization $org): bool => (bool) ($org?->settings['modes'][self::WHOLESALE_PASAR_MODE] ?? false));

        Feature::define(self::GARMENT_MANUFACTURING, fn (?Organization $org): bool => (bool) ($org?->settings['modes'][self::GARMENT_MANUFACTURING] ?? false));
    }

    /**
     * @return array{marketplace_mode: bool, wholesale_pasar_mode: bool, garment_manufacturing: bool}
     */
    public static function activeFor(?Organization $org): array
    {
        if ($org === null) {
            return [
                'marketplace_mode' => false,
                'wholesale_pasar_mode' => false,
                'garment_manufacturing' => false,
            ];
        }

        return [
            'marketplace_mode' => Feature::for($org)->active(self::MARKETPLACE_MODE),
            'wholesale_pasar_mode' => Feature::for($org)->active(self::WHOLESALE_PASAR_MODE),
            'garment_manufacturing' => Feature::for($org)->active(self::GARMENT_MANUFACTURING),
        ];
    }
}
