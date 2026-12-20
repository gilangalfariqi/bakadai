<?php

declare(strict_types=1);

use App\Support\Database\RowLevelSecurity;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** @var list<string> */
    private array $tenantTables = [
        'warehouses',
        'suppliers',
        'inventory_balances',
        'stock_movements',
        'shipment_return_evidences',
        'sku_daily_metrics',
    ];

    public function up(): void
    {
        Schema::create('warehouses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 120);
            $table->string('type', 32)->default('main_warehouse'); // main_warehouse, store_kiosk, return_quarantine, consignment_partner
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
            $table->index(['organization_id', 'type', 'is_active']);
        });

        Schema::create('suppliers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 160);
            $table->string('phone', 32)->nullable();
            $table->text('address')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
        });

        Schema::create('inventory_balances', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->integer('qty_on_hand')->default(0);
            $table->integer('qty_reserved')->default(0);
            $table->timestamps();

            $table->unique(
                ['organization_id', 'warehouse_id', 'product_variant_id'],
                'inv_bal_org_wh_variant_unique'
            );
            $table->index(['organization_id', 'product_variant_id']);
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->string('movement_type', 40);
            $table->integer('quantity_delta');
            $table->integer('balance_after');
            $table->bigInteger('unit_cost_minor')->default(0);
            $table->bigInteger('total_cost_minor')->default(0);
            $table->string('reference_type', 64)->nullable();
            $table->uuid('reference_id')->nullable();
            $table->string('reference_code', 96)->nullable();
            $table->text('notes')->nullable();
            $table->boolean('needs_discrepancy_review')->default(false);
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moved_at')->useCurrent();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'product_variant_id', 'moved_at'], 'sm_org_variant_moved_idx');
            $table->index(['organization_id', 'movement_type', 'moved_at'], 'sm_org_type_moved_idx');
            $table->index(['organization_id', 'needs_discrepancy_review'], 'sm_org_discrepancy_idx');
        });

        Schema::create('shipment_return_evidences', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_channel_id')->nullable()->constrained('sales_channels')->nullOnDelete();
            $table->string('platform_order_sn', 96);
            $table->string('tracking_number', 96);
            $table->string('status', 32)->default('shipped'); // shipped, returned_intact, returned_damaged, dispute_claimed
            $table->foreignUuid('outbound_scanned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('return_unboxing_media_url')->nullable();
            $table->text('condition_notes')->nullable();
            $table->timestamp('inspected_at')->nullable();
            $table->timestamps();

            $table->unique(
                ['organization_id', 'sales_channel_id', 'platform_order_sn'],
                'sre_org_channel_ordersn_unique'
            );
            $table->index(['organization_id', 'tracking_number']);
            $table->index(['organization_id', 'status']);
        });

        Schema::create('sku_daily_metrics', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->cascadeOnDelete();
            $table->date('metric_date');
            $table->unsignedInteger('qty_sold_30d')->default(0);
            $table->bigInteger('gross_revenue_30d_minor')->default(0);
            $table->bigInteger('cogs_30d_minor')->default(0);
            $table->bigInteger('gross_profit_30d_minor')->default(0);
            $table->integer('qty_on_hand_snapshot')->default(0);
            $table->unsignedInteger('daily_velocity_x100')->default(0); // e.g. 250 = 2.50 pcs/day
            $table->unsignedInteger('days_of_supply')->nullable();
            $table->unsignedInteger('sell_through_bps')->default(0); // basis points: 5000 = 50.00%
            $table->unsignedInteger('days_since_last_sale')->nullable();
            $table->string('abc_class', 1)->default('C'); // A, B, C
            $table->string('fsn_class', 1)->default('N'); // F, S, N
            $table->boolean('is_broken_size')->default(false);
            $table->bigInteger('frozen_cash_minor')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'product_variant_id', 'metric_date'], 'sdm_org_variant_date_unique');
            $table->index(['organization_id', 'metric_date', 'abc_class', 'fsn_class'], 'sdm_org_date_abc_fsn_idx');
        });

        foreach ($this->tenantTables as $table) {
            RowLevelSecurity::enableTenantPolicy($table);
        }

        RowLevelSecurity::enableAppendOnlyTrigger('stock_movements');
    }

    public function down(): void
    {
        foreach (array_reverse($this->tenantTables) as $table) {
            RowLevelSecurity::disable($table);
            Schema::dropIfExists($table);
        }
    }
};
