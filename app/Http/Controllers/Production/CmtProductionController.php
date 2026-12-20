<?php

declare(strict_types=1);

namespace App\Http\Controllers\Production;

use App\Http\Controllers\Controller;
use App\Models\CmtVendor;
use App\Models\FabricRoll;
use App\Models\ProductionOrder;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\RawMaterial;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Production\Services\CmtProductionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

final class CmtProductionController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $canViewCogs = $this->canViewCogs($user);

        $orders = ProductionOrder::query()
            ->with(['style', 'vendor'])
            ->latest()
            ->limit(30)
            ->get()
            ->map(fn (ProductionOrder $o): array => [
                'id' => $o->id,
                'spk_number' => $o->spk_number,
                'product_style_id' => $o->product_style_id,
                'status' => $o->status,
                'planned_qty' => $o->planned_qty,
                'actual_cut_qty' => $o->actual_cut_qty,
                'wastage_variance_bps' => $o->wastage_variance_bps,
                'high_wastage_alert' => $o->high_wastage_alert,
                'lot_shade_warning' => $o->lot_shade_warning,
                'actual_unit_cogs_minor' => $canViewCogs ? $o->actual_unit_cogs_minor : null,
                'style' => $o->style !== null ? [
                    'style_code' => $o->style->style_code,
                    'name' => $o->style->name,
                ] : null,
                'vendor' => $o->vendor !== null ? [
                    'name' => $o->vendor->name,
                ] : null,
            ]);

        $variants = ProductVariant::query()
            ->where('grade', 'A')
            ->orderBy('sku')
            ->get(['id', 'product_style_id', 'sku', 'short_code', 'size_code']);

        return Inertia::render('production/index', [
            'orders' => $orders,
            'rolls' => FabricRoll::query()->with('rawMaterial')->where('status', '!=', 'depleted')->latest()->get(),
            'styles' => ProductStyle::query()->get(['id', 'style_code', 'name']),
            'variants' => $variants,
            'vendors' => CmtVendor::query()->where('is_active', true)->get(['id', 'code', 'name', 'default_rate_per_pcs_minor']),
            'warehouses' => Warehouse::query()->where('is_active', true)->get(['id', 'name']),
            'canViewCogs' => $canViewCogs,
        ]);
    }

    public function storeOrder(Request $request): RedirectResponse
    {
        /** @var array{product_style_id: string, cmt_vendor_id?: string|null, target_warehouse_id: string, planned_qty: int, cmt_rate_per_pcs_minor: int, finishing_cost_minor?: int} $validated */
        $validated = $request->validate([
            'product_style_id' => ['required', 'uuid'],
            'cmt_vendor_id' => ['nullable', 'uuid'],
            'target_warehouse_id' => ['required', 'uuid'],
            'planned_qty' => ['required', 'integer', 'min:1'],
            'cmt_rate_per_pcs_minor' => ['required', 'integer', 'min:0'],
            'finishing_cost_minor' => ['nullable', 'integer', 'min:0'],
        ]);

        /** @var User $user */
        $user = $request->user();

        ProductionOrder::query()->create([
            'organization_id' => $user->organization_id,
            'spk_number' => 'SPK-'.now()->format('Ymd').'-'.Str::upper(Str::random(4)),
            'product_style_id' => $validated['product_style_id'],
            'cmt_vendor_id' => $validated['cmt_vendor_id'] ?? null,
            'target_warehouse_id' => $validated['target_warehouse_id'],
            'status' => 'draft',
            'planned_qty' => $validated['planned_qty'],
            'cmt_rate_per_pcs_minor' => $validated['cmt_rate_per_pcs_minor'],
            'finishing_cost_minor' => (int) ($validated['finishing_cost_minor'] ?? 0),
        ]);

        return back()->with('success', 'SPK Produksi CMT baru berhasil dibuat.');
    }

    public function storeRoll(Request $request): RedirectResponse
    {
        /** @var array{material_name: string, roll_number: string, lot_dye_batch: string, length_x100: int, unit_cost_minor: int} $validated */
        $validated = $request->validate([
            'material_name' => ['required', 'string', 'max:160'],
            'roll_number' => ['required', 'string', 'max:64'],
            'lot_dye_batch' => ['required', 'string', 'max:64'],
            'length_x100' => ['required', 'integer', 'min:1'],
            'unit_cost_minor' => ['required', 'integer', 'min:0'],
        ]);

        /** @var User $user */
        $user = $request->user();

        $material = RawMaterial::query()->firstOrCreate(
            [
                'organization_id' => $user->organization_id,
                'code' => 'MAT-'.strtoupper(substr(Str::slug($validated['material_name'], ''), 0, 8)),
            ],
            [
                'name' => $validated['material_name'],
                'category' => 'fabric',
                'uom' => 'yard',
                'unit_cost_minor' => $validated['unit_cost_minor'],
            ]
        );

        FabricRoll::query()->create([
            'organization_id' => $user->organization_id,
            'raw_material_id' => $material->id,
            'roll_number' => strtoupper(trim($validated['roll_number'])),
            'lot_dye_batch' => strtoupper(trim($validated['lot_dye_batch'])),
            'initial_length_x100' => $validated['length_x100'],
            'remaining_length_x100' => $validated['length_x100'],
            'uom' => 'yard',
            'unit_cost_minor' => $validated['unit_cost_minor'],
            'status' => 'available',
        ]);

        return back()->with('success', "Fabric Roll {$validated['roll_number']} berhasil dicatat.");
    }

    public function issueRolls(Request $request, ProductionOrder $productionOrder, CmtProductionService $service): RedirectResponse
    {
        /** @var array{rolls: list<array{fabric_roll_id: string, issued_length_x100: int}>} $validated */
        $validated = $request->validate([
            'rolls' => ['required', 'array', 'min:1'],
            'rolls.*.fabric_roll_id' => ['required', 'uuid'],
            'rolls.*.issued_length_x100' => ['required', 'integer', 'min:1'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $service->issueRolls($productionOrder, $validated['rolls'], $user->id);

        return back()->with('success', 'Kain Roll berhasil dikeluarkan ke WIP meja potong.');
    }

    public function recordCutting(Request $request, ProductionOrder $productionOrder, CmtProductionService $service): RedirectResponse
    {
        /** @var array{actual_cut_qty: int} $validated */
        $validated = $request->validate([
            'actual_cut_qty' => ['required', 'integer', 'min:1'],
        ]);

        $service->recordCutting($productionOrder, $validated['actual_cut_qty']);

        return back()->with('success', 'Hasil potong aktual & perhitungan susut kain tercatat.');
    }

    public function completeQc(Request $request, ProductionOrder $productionOrder, CmtProductionService $service): RedirectResponse
    {
        /** @var array{qc_lines: list<array{product_variant_id: string, qty_grade_a: int, qty_grade_b: int, qty_reject: int, defect_notes?: string|null}>} $validated */
        $validated = $request->validate([
            'qc_lines' => ['required', 'array', 'min:1'],
            'qc_lines.*.product_variant_id' => ['required', 'uuid'],
            'qc_lines.*.qty_grade_a' => ['required', 'integer', 'min:0'],
            'qc_lines.*.qty_grade_b' => ['required', 'integer', 'min:0'],
            'qc_lines.*.qty_reject' => ['required', 'integer', 'min:0'],
            'qc_lines.*.defect_notes' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $service->completeQc($productionOrder, $validated['qc_lines'], $user->id);

        return back()->with('success', 'QC selesai: Grade A/B masuk stok & jurnal HPP Aktual tercatat.');
    }

    private function canViewCogs(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }
}
