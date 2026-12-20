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
        'accounts',
        'accounting_period_locks',
        'journal_entries',
        'journal_entry_lines',
        'marketplace_settlements',
        'ap_ar_entries',
    ];

    public function up(): void
    {
        Schema::create('accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 16);
            $table->string('name', 160);
            $table->string('type', 24); // asset, liability, equity, revenue, contra_revenue, cogs, expense
            $table->string('normal_balance', 8); // debit, credit
            $table->boolean('is_system')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
            $table->index(['organization_id', 'type']);
        });

        Schema::create('accounting_period_locks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->date('locked_until_date');
            $table->foreignUuid('locked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'locked_until_date']);
        });

        Schema::create('journal_entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('entry_number', 64);
            $table->date('entry_date');
            $table->string('description', 255);
            $table->string('source_type', 64)->nullable();
            $table->uuid('source_id')->nullable();
            $table->foreignUuid('sales_channel_id')->nullable()->constrained('sales_channels')->nullOnDelete();
            $table->boolean('is_reversed')->default(false);
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['organization_id', 'entry_number']);
            $table->index(['organization_id', 'entry_date']);
            $table->index(['organization_id', 'sales_channel_id', 'entry_date'], 'je_org_channel_date_idx');
        });

        Schema::create('journal_entry_lines', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('journal_entry_id')->constrained('journal_entries')->restrictOnDelete();
            $table->foreignUuid('account_id')->constrained('accounts')->restrictOnDelete();
            $table->bigInteger('debit_minor')->default(0);
            $table->bigInteger('credit_minor')->default(0);
            $table->string('memo', 255)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'account_id']);
            $table->index(['organization_id', 'journal_entry_id']);
        });

        Schema::create('marketplace_settlements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_channel_id')->constrained('sales_channels')->restrictOnDelete();
            $table->string('platform_order_sn', 96);
            $table->date('settlement_date');
            $table->bigInteger('gross_sales_minor')->default(0);
            $table->bigInteger('seller_voucher_minor')->default(0);
            $table->bigInteger('platform_admin_fee_minor')->default(0);
            $table->bigInteger('affiliate_commission_minor')->default(0);
            $table->bigInteger('shipping_diff_minor')->default(0);
            $table->bigInteger('net_payout_minor')->default(0);
            $table->string('status', 32)->default('settled'); // escrow_pending, settled, returned_rts
            $table->foreignUuid('journal_entry_id')->nullable()->constrained('journal_entries')->nullOnDelete();
            $table->foreignUuid('settled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(
                ['organization_id', 'sales_channel_id', 'platform_order_sn'],
                'ms_org_channel_ordersn_unique'
            );
            $table->index(['organization_id', 'status', 'settlement_date'], 'ms_org_status_date_idx');
        });

        Schema::create('ap_ar_entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('entry_type', 24); // payable_ap, receivable_ar
            $table->string('counterparty_name', 160);
            $table->string('reference_code', 96);
            $table->bigInteger('total_amount_minor')->default(0);
            $table->bigInteger('paid_amount_minor')->default(0);
            $table->date('due_date');
            $table->string('status', 24)->default('open'); // open, partial, paid
            $table->timestamps();

            $table->index(['organization_id', 'entry_type', 'status', 'due_date'], 'apar_org_type_status_due_idx');
        });

        foreach ($this->tenantTables as $table) {
            RowLevelSecurity::enableTenantPolicy($table);
        }

        RowLevelSecurity::enableAppendOnlyTrigger('journal_entry_lines');
    }

    public function down(): void
    {
        foreach (array_reverse($this->tenantTables) as $table) {
            RowLevelSecurity::disable($table);
            Schema::dropIfExists($table);
        }
    }
};
