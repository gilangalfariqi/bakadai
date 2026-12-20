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
        'raw_materials',
        'fabric_rolls',
        'bom_lines',
        'cmt_vendors',
        'production_orders',
        'production_qc_results',
    ];

    public function up(): void
    {
        Schema::create('raw_materials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 160);
            $table->string('category', 32)->default('fabric'); // fabric, trim, packaging
            $table->string('uom', 16)->default('yard'); // yard, meter, kg, pcs
            $table->bigInteger('unit_cost_minor')->default(0);
            $table->integer('qty_on_hand_x100')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
        });

        Schema::create('fabric_rolls', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('raw_material_id')->constrained('raw_materials')->restrictOnDelete();
            $table->string('roll_number', 64);
            $table->string('lot_dye_batch', 64);
            $table->unsignedInteger('initial_length_x100'); // e.g. 6250 = 62.50 yard
            $table->unsignedInteger('remaining_length_x100');
            $table->string('uom', 16)->default('yard');
            $table->bigInteger('unit_cost_minor')->default(0);
            $table->string('status', 24)->default('available'); // available, partial, depleted
            $table->timestamps();

            $table->unique(['organization_id', 'roll_number']);
            $table->index(['organization_id', 'lot_dye_batch']);
        });

        Schema::create('bom_lines', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_style_id')->constrained('product_styles')->cascadeOnDelete();
            $table->foreignUuid('style_colorway_id')->nullable()->constrained('style_colorways')->nullOnDelete();
            $table->foreignUuid('raw_material_id')->constrained('raw_materials')->restrictOnDelete();
            $table->unsignedInteger('consumption_per_pcs_x100'); // e.g. 155 = 1.55 yard/pcs
            $table->unsignedSmallInteger('wastage_allowance_bps')->default(500); // 500 = 5.00%
            $table->timestamps();
        });

        Schema::create('cmt_vendors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 160);
            $table->string('phone', 32)->nullable();
            $table->bigInteger('default_rate_per_pcs_minor')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
        });

        Schema::create('production_orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('spk_number', 64);
            $table->foreignUuid('product_style_id')->constrained('product_styles')->restrictOnDelete();
            $table->foreignUuid('cmt_vendor_id')->nullable()->constrained('cmt_vendors')->nullOnDelete();
            $table->foreignUuid('target_warehouse_id')->constrained('warehouses')->restrictOnDelete();
            $table->string('status', 32)->default('draft'); // draft, material_issued, cutting, sewing, finishing, qc_inspection, completed
            $table->unsignedInteger('planned_qty')->default(0);
            $table->unsignedInteger('actual_cut_qty')->default(0);
            $table->bigInteger('material_cost_minor')->default(0);
            $table->bigInteger('cmt_rate_per_pcs_minor')->default(0);
            $table->bigInteger('finishing_cost_minor')->default(0);
            $table->unsignedInteger('fabric_issued_length_x100')->default(0);
            $table->integer('wastage_variance_bps')->default(0);
            $table->boolean('high_wastage_alert')->default(false);
            $table->boolean('lot_shade_warning')->default(false);
            $table->bigInteger('actual_unit_cogs_minor')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'spk_number']);
            $table->index(['organization_id', 'status']);
        });

        Schema::create('production_qc_results', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('production_order_id')->constrained('production_orders')->cascadeOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->unsignedInteger('qty_grade_a')->default(0);
            $table->unsignedInteger('qty_grade_b')->default(0);
            $table->unsignedInteger('qty_reject')->default(0);
            $table->text('defect_notes')->nullable();
            $table->foreignUuid('inspected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('inspected_at')->useCurrent();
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
