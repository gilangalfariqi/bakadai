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
        'sales_channels',
        'collections',
        'product_styles',
        'style_colorways',
        'product_variants',
        'product_bundles',
        'bundle_items',
        'marketplace_column_mappings',
        'marketplace_import_batches',
        'marketplace_sku_maps',
    ];

    public function up(): void
    {
        Schema::create('sales_channels', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('channel_type', 32); // shopee, tiktok_shop, tokopedia, lazada, pos_store, whatsapp, wholesale
            $table->string('account_name', 120);
            $table->unsignedInteger('default_admin_fee_bps')->default(0); // basis points: 850 = 8.50%
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'channel_type', 'account_name']);
            $table->index(['organization_id', 'is_active']);
        });

        Schema::create('collections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('code', 32);
            $table->string('name', 120);
            $table->string('season_year', 16)->nullable();
            $table->string('status', 32)->default('active');
            $table->timestamps();

            $table->unique(['organization_id', 'code']);
        });

        Schema::create('product_styles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('collection_id')->nullable()->constrained('collections')->nullOnDelete();
            $table->string('style_code', 64);
            $table->string('name');
            $table->string('category', 64)->default('TOP');
            $table->string('size_scale', 32)->default('alpha_standard'); // alpha_standard, numeric_bottoms, modest_allsize
            $table->bigInteger('base_cost_minor')->default(0);
            $table->bigInteger('retail_price_minor')->default(0);
            $table->bigInteger('wholesale_price_minor')->default(0);
            $table->json('size_chart_json')->nullable();
            $table->string('status', 32)->default('active');
            $table->timestamps();

            $table->unique(['organization_id', 'style_code']);
            $table->index(['organization_id', 'collection_id', 'status']);
        });

        Schema::create('style_colorways', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_style_id')->constrained('product_styles')->cascadeOnDelete();
            $table->string('color_code', 16);
            $table->string('color_name', 80);
            $table->string('hex_code', 16)->default('#1F2937');
            $table->string('swatch_url')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'product_style_id', 'color_code']);
        });

        Schema::create('product_variants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_style_id')->constrained('product_styles')->cascadeOnDelete();
            $table->foreignUuid('style_colorway_id')->constrained('style_colorways')->cascadeOnDelete();
            $table->string('sku', 96);
            $table->string('short_code', 24);
            $table->string('barcode', 32);
            $table->string('size_code', 16);
            $table->unsignedSmallInteger('size_sort_order')->default(10);
            $table->boolean('is_core_size')->default(false);
            $table->string('grade', 8)->default('A'); // A or B
            $table->bigInteger('avg_unit_cost_minor')->default(0);
            $table->bigInteger('retail_price_minor')->default(0);
            $table->bigInteger('wholesale_price_minor')->default(0);
            $table->unsignedInteger('reorder_point')->default(5);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'sku']);
            $table->unique(['organization_id', 'short_code']);
            $table->unique(['organization_id', 'barcode']);
            $table->unique(
                ['organization_id', 'product_style_id', 'style_colorway_id', 'size_code', 'grade'],
                'pv_org_style_color_size_grade_unique'
            );
            $table->index(['organization_id', 'product_style_id', 'size_sort_order']);
        });

        Schema::create('product_bundles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('bundle_sku', 96);
            $table->string('short_code', 24);
            $table->string('name');
            $table->bigInteger('bundle_price_minor')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['organization_id', 'bundle_sku']);
            $table->unique(['organization_id', 'short_code']);
        });

        Schema::create('bundle_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('product_bundle_id')->constrained('product_bundles')->cascadeOnDelete();
            $table->foreignUuid('product_variant_id')->constrained('product_variants')->restrictOnDelete();
            $table->unsignedInteger('qty_per_bundle')->default(1);
            $table->timestamps();

            $table->unique(['organization_id', 'product_bundle_id', 'product_variant_id'], 'bi_org_bundle_variant_unique');
        });

        Schema::create('marketplace_column_mappings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->string('channel_type', 32);
            $table->string('template_name', 120);
            $table->json('mapping_json');
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->unique(['organization_id', 'channel_type', 'template_name'], 'mcm_org_channel_tpl_unique');
        });

        Schema::create('marketplace_import_batches', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_channel_id')->nullable()->constrained('sales_channels')->nullOnDelete();
            $table->string('file_name');
            $table->string('status', 32)->default('pending'); // pending, completed, failed
            $table->unsignedInteger('total_rows')->default(0);
            $table->unsignedInteger('imported_styles')->default(0);
            $table->unsignedInteger('imported_variants')->default(0);
            $table->json('error_summary_json')->nullable();
            $table->foreignUuid('imported_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'status']);
        });

        Schema::create('marketplace_sku_maps', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignUuid('sales_channel_id')->constrained('sales_channels')->cascadeOnDelete();
            $table->string('external_platform_sku', 128);
            $table->foreignUuid('product_variant_id')->nullable()->constrained('product_variants')->cascadeOnDelete();
            $table->foreignUuid('product_bundle_id')->nullable()->constrained('product_bundles')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['organization_id', 'sales_channel_id', 'external_platform_sku'], 'msm_org_channel_extsku_unique');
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
