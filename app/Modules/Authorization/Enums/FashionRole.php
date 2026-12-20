<?php

declare(strict_types=1);

namespace App\Modules\Authorization\Enums;

use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
enum FashionRole: string
{
    case Owner = 'owner';
    case StoreManager = 'store_manager';
    case Merchandiser = 'merchandiser';
    case WarehouseQc = 'warehouse_qc';
    case SalesPos = 'sales_pos';
    case WholesaleCashier = 'wholesale_cashier';
    case ProductionManager = 'production_manager';
    case Finance = 'finance';
    case Auditor = 'auditor';

    public function canViewCogsAndProfit(): bool
    {
        return match ($this) {
            self::Owner, self::StoreManager, self::Merchandiser, self::Finance, self::Auditor => true,
            self::WarehouseQc, self::SalesPos, self::WholesaleCashier, self::ProductionManager => false,
        };
    }
}
