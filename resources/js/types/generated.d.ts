declare namespace App {
namespace Data {
export type OrganizationContextData = {
id: string,
name: string,
slug: string,
currency: string,
hasOwnerPin: boolean,
marketplaceMode: boolean,
wholesalePasarMode: boolean,
garmentManufacturing: boolean,
isReadOnlySubscription: boolean,
};
export type VariantLookupItemData = {
id: string,
sku: string,
shortCode: string,
barcode: string,
styleName: string,
colorName: string,
hexCode: string,
sizeCode: string,
isCoreSize: boolean,
retailPriceMinor: number,
wholesalePriceMinor: number,
avgUnitCostMinor: number | null,
};
}
namespace Modules {
namespace Authorization {
namespace Enums {
export type FashionRole = 'owner' | 'store_manager' | 'merchandiser' | 'warehouse_qc' | 'sales_pos' | 'wholesale_cashier' | 'production_manager' | 'finance' | 'auditor';
}
}
namespace Inventory {
namespace Enums {
export type StockMovementType = 'in_supplier_po' | 'in_production_qc' | 'in_customer_return' | 'in_exchange_swap' | 'in_transfer_branch' | 'in_opname_surplus' | 'out_sale_pos' | 'out_sale_online' | 'out_sale_wholesale' | 'out_consignment' | 'out_endorse_sample' | 'out_exchange_swap' | 'out_transfer_branch' | 'out_return_to_vendor' | 'out_damaged_reject' | 'out_opname_shortage' | 'out_transit_discrepancy' | 'out_production_issue';
}
}
}
}
