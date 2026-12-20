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
        'customers',
        'product_pack_tiers',
        'product_pack_tier_items',
        'sales_orders',
        'sales_order_items',
        'sales_payments',
        'daily_cash_closings',
        'customer_credit_accounts',
        'ar_installment_payments',
        'cargo_dispatches',
        'kiosk_restock_requests',
        'pre_orders',
    ];

    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 160);
            $table->string('phone', 32);
            $table->string('shop_name', 160)->nullable();
            $table->string('city', 120)->nullable();
            $table->string('customer_type', 32)->default('retail'); // retail, reseller, wholesale_pasar
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'phone']);
            $table->unique(['organization_id', 'code']);
        });

        Schema::create('product_pack_tiers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_style_id')->constrained('product_styles')->cascadeOnDelete();
            $table->string('uom_type', 24); // pcs, seri, lusin, kodi, bal
            $table->unsignedSmallInteger('pcs_multiplier')->default(1);
            $table->unsignedSmallInteger('min_qty_packs')->default(1);
            $table->bigInteger('tier_price_per_pcs_minor')->default(0);
            $table->bigInteger('floor_price_per_pcs_minor')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'product_style_id', 'uom_type'], 'ppt_org_style_uom_unique');
        });

        Schema::create('product_pack_tier_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_pack_tier_id')->constrained('product_pack_tiers')->cascadeOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->unsignedSmallInteger('qty_per_pack')->default(1);
            $table->timestamps();

            $table->unique(['organization_id', 'product_pack_tier_id', 'product_variant_id'], 'ppti_org_tier_variant_unique');
        });

        Schema::create('sales_orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('order_number', 64);
            $table->uuid('client_uuid')->nullable(); // Browser UUIDv7 for offline POS idempotency
            $table->foreignUuid('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('order_type', 32)->default('pos_retail'); // pos_retail, wholesale_pasar, pre_order, consignment
            $table->bigInteger('subtotal_minor')->default(0);
            $table->bigInteger('negotiated_discount_minor')->default(0);
            $table->bigInteger('porter_fee_minor')->default(0);
            $table->bigInteger('grand_total_minor')->default(0);
            $table->bigInteger('paid_minor')->default(0);
            $table->bigInteger('outstanding_minor')->default(0);
            $table->string('payment_status', 24)->default('paid'); // paid, partial_dp, tempo_unpaid
            $table->date('due_date')->nullable();
            $table->boolean('is_offline_sync')->default(false);
            $table->boolean('owner_pin_approved')->default(false);
            $table->foreignUuid('cashier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('sold_at')->useCurrent();
            $table->timestamps();

            $table->unique(['organization_id', 'order_number']);
            $table->unique(['organization_id', 'client_uuid']);
            $table->index(['organization_id', 'customer_id', 'payment_status'], 'so_org_cust_paystat_idx');
        });

        Schema::create('sales_order_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_order_id')->constrained('sales_orders')->cascadeOnDelete();
            $table->foreignUuid('product_variant_id')->nullable()->constrained('product_variants')->restrictOnDelete();
            $table->foreignUuid('product_pack_tier_id')->nullable()->constrained('product_pack_tiers')->nullOnDelete();
            $table->string('uom_type', 24)->default('pcs');
            $table->unsignedInteger('qty_packs')->default(1);
            $table->unsignedInteger('qty_pcs')->default(1);
            $table->bigInteger('original_unit_price_minor')->default(0);
            $table->bigInteger('negotiated_unit_price_minor')->default(0);
            $table->bigInteger('line_total_minor')->default(0);
            $table->timestamps();
        });

        Schema::create('sales_payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_order_id')->constrained('sales_orders')->cascadeOnDelete();
            $table->string('payment_method', 32); // cash, qris, bank_transfer, tempo_kasbon
            $table->bigInteger('amount_minor')->default(0);
            $table->string('reference_no', 96)->nullable();
            $table->timestamp('paid_at')->useCurrent();
            $table->foreignUuid('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['organization_id', 'payment_method', 'paid_at'], 'sp_org_method_paid_idx');
        });

        Schema::create('daily_cash_closings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->date('shift_date');
            $table->foreignUuid('cashier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->bigInteger('expected_cash_minor')->default(0);
            $table->bigInteger('actual_cash_minor')->default(0);
            $table->bigInteger('variance_minor')->default(0);
            $table->bigInteger('qris_transfer_minor')->default(0);
            $table->text('notes')->nullable();
            $table->timestamp('closed_at')->useCurrent();
            $table->timestamps();

            $table->index(['organization_id', 'shift_date']);
        });

        Schema::create('customer_credit_accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->bigInteger('credit_limit_minor')->default(0);
            $table->unsignedSmallInteger('default_tempo_days')->default(14);
            $table->bigInteger('current_outstanding_minor')->default(0);
            $table->bigInteger('overdue_amount_minor')->default(0);
            $table->boolean('is_blocked_at_pos')->default(false);
            $table->timestamps();

            $table->unique(['organization_id', 'customer_id']);
        });

        Schema::create('ar_installment_payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('sales_order_id')->constrained('sales_orders')->restrictOnDelete();
            $table->bigInteger('amount_paid_minor')->default(0);
            $table->string('payment_method', 32)->default('bank_transfer');
            $table->timestamp('paid_at')->useCurrent();
            $table->foreignUuid('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('proof_url')->nullable();
            $table->foreignUuid('journal_entry_id')->nullable()->constrained('journal_entries')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('cargo_dispatches', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_order_id')->constrained('sales_orders')->cascadeOnDelete();
            $table->string('cargo_provider_name', 120);
            $table->string('recipient_shop_name', 160);
            $table->string('destination_city', 120);
            $table->unsignedSmallInteger('koli_total')->default(1);
            $table->unsignedInteger('total_pcs')->default(0);
            $table->bigInteger('porter_fee_minor')->default(0);
            $table->string('porter_charged_to', 24)->default('buyer'); // buyer, store_expense
            $table->string('waybill_no', 96)->nullable();
            $table->timestamp('dispatched_at')->useCurrent();
            $table->timestamps();
        });

        Schema::create('kiosk_restock_requests', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('from_warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignUuid('to_kiosk_id')->constrained('warehouses')->restrictOnDelete();
            $table->foreignUuid('requested_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('fulfilled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->json('items_json');
            $table->string('status', 32)->default('requested'); // requested, packing, on_runner, received, received_with_discrepancy
            $table->timestamp('received_at')->nullable();
            $table->timestamps();
        });

        Schema::create('pre_orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('sales_order_id')->nullable()->constrained('sales_orders')->nullOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->unsignedInteger('qty_ordered')->default(1);
            $table->bigInteger('dp_paid_minor')->default(0);
            $table->bigInteger('remaining_minor')->default(0);
            $table->date('expected_ready_date')->nullable();
            $table->string('status', 32)->default('waiting_production'); // waiting_production, ready_for_pickup, completed, cancelled
            $table->timestamps();
        });

        foreach ($this->tenantTables as $table) {
            RowLevelSecurity::enableTenantPolicy($table);
        }
    }

    public function down(): void
    {
        foreach (array_reverse($this->tenantTables) as $table) {
            RowLevelSecurity::disable($table);
            Schema::dropIfExists($table);
        }
    }
};
