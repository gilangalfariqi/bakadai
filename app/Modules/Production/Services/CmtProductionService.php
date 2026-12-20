<?php

declare(strict_types=1);

namespace App\Modules\Production\Services;

use App\Models\BomLine;
use App\Models\FabricRoll;
use App\Models\ProductionOrder;
use App\Models\ProductionQcResult;
use App\Models\ProductVariant;
use App\Models\Warehouse;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Catalog\Services\VariantMatrixService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CmtProductionService
{
    public function __construct(
        private readonly StockLedger $stockLedger,
        private readonly AutomatedJournalService $journalService,
        private readonly VariantMatrixService $matrixService,
    ) {}

    /**
     * Step 1: Issue fabric rolls from warehouse to cutting table / CMT vendor (draft -> material_issued).
     *
     * @param  list<array{fabric_roll_id: string, issued_length_x100: int}>  $rollAllocations
     */
    public function issueRolls(
        ProductionOrder $order,
        array $rollAllocations,
        ?string $userId = null,
    ): ProductionOrder {
        if ($order->status !== 'draft') {
            throw ValidationException::withMessages([
                'status' => "SPK #{$order->spk_number} tidak bisa mengeluarkan kain karena status saat ini '{$order->status}' (harus 'draft').",
            ]);
        }

        if ($rollAllocations === []) {
            throw ValidationException::withMessages(['rolls' => 'Minimal satu roll kain harus dialokasikan.']);
        }

        return DB::transaction(function () use ($order, $rollAllocations, $userId): ProductionOrder {
            $rollIds = array_values(array_unique(array_column($rollAllocations, 'fabric_roll_id')));
            sort($rollIds);

            $rolls = FabricRoll::query()
                ->where('organization_id', $order->organization_id)
                ->whereIn('id', $rollIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $distinctLots = [];
            $totalIssuedLengthX100 = 0;
            $totalMaterialCostMinor = 0;

            foreach ($rollAllocations as $alloc) {
                $roll = $rolls->get($alloc['fabric_roll_id']);
                $issuedX100 = (int) $alloc['issued_length_x100'];

                if ($roll === null || $issuedX100 <= 0) {
                    throw ValidationException::withMessages(['rolls' => 'Data roll kain tidak valid.']);
                }

                if ($roll->remaining_length_x100 < $issuedX100) {
                    throw ValidationException::withMessages([
                        'rolls' => "Sisa panjang Roll {$roll->roll_number} tidak mencukupi.",
                    ]);
                }

                $distinctLots[$roll->lot_dye_batch] = true;
                $newRemaining = $roll->remaining_length_x100 - $issuedX100;

                $roll->update([
                    'remaining_length_x100' => $newRemaining,
                    'status' => $newRemaining === 0 ? 'depleted' : 'partial',
                ]);

                $totalIssuedLengthX100 += $issuedX100;
                $totalMaterialCostMinor += (int) round(($issuedX100 / 100) * $roll->unit_cost_minor);
            }

            $lotShadeWarning = count($distinctLots) > 1;

            $order->update([
                'status' => 'material_issued',
                'fabric_issued_length_x100' => $totalIssuedLengthX100,
                'material_cost_minor' => $totalMaterialCostMinor,
                'lot_shade_warning' => $lotShadeWarning,
            ]);

            if ($totalMaterialCostMinor > 0) {
                $this->journalService->post(
                    organizationId: $order->organization_id,
                    entryDate: now(),
                    description: "Pengeluaran Kain Roll ke WIP — {$order->spk_number}",
                    lines: [
                        ['account_code' => '1142', 'debit_minor' => $totalMaterialCostMinor, 'memo' => "WIP {$order->spk_number}"],
                        ['account_code' => '1141', 'credit_minor' => $totalMaterialCostMinor, 'memo' => "Bahan Baku {$order->spk_number}"],
                    ],
                    sourceType: 'production_order',
                    sourceId: $order->id,
                    userId: $userId,
                );
            }

            return $order->fresh() ?? $order;
        });
    }

    /**
     * Step 2: Record actual cutting output & compute fabric wastage variance % vs BOM (material_issued -> cutting).
     */
    public function recordCutting(ProductionOrder $order, int $actualCutQty): ProductionOrder
    {
        if ($order->status !== 'material_issued') {
            throw ValidationException::withMessages([
                'status' => "SPK #{$order->spk_number} harus berstatus 'material_issued' sebelum catat hasil potong.",
            ]);
        }

        if ($actualCutQty <= 0) {
            throw ValidationException::withMessages(['actual_cut_qty' => 'Hasil potong aktual harus lebih dari 0 pcs.']);
        }

        $bomConsumptionX100 = (int) BomLine::query()
            ->where('organization_id', $order->organization_id)
            ->where('product_style_id', $order->product_style_id)
            ->avg('consumption_per_pcs_x100');

        if ($bomConsumptionX100 <= 0) {
            $bomConsumptionX100 = 150; // default 1.50 yard/pcs
        }

        $actualConsumptionX100 = $order->fabric_issued_length_x100 / $actualCutQty;
        $varianceBps = (int) round((($actualConsumptionX100 - $bomConsumptionX100) / $bomConsumptionX100) * 10_000);

        $order->update([
            'status' => 'cutting',
            'actual_cut_qty' => $actualCutQty,
            'wastage_variance_bps' => $varianceBps,
            'high_wastage_alert' => $varianceBps > 500, // > 5% wastage alert
        ]);

        return $order->fresh() ?? $order;
    }

    /**
     * Step 3: Advance state machine (cutting -> sewing -> finishing -> qc_inspection).
     */
    public function advanceStage(ProductionOrder $order, string $nextStatus): ProductionOrder
    {
        $allowed = [
            'cutting' => 'sewing',
            'sewing' => 'finishing',
            'finishing' => 'qc_inspection',
        ];

        if (($allowed[$order->status] ?? null) !== $nextStatus) {
            throw ValidationException::withMessages([
                'status' => "Transisi ilegal dari '{$order->status}' ke '{$nextStatus}'.",
            ]);
        }

        $order->update(['status' => $nextStatus]);

        return $order->fresh() ?? $order;
    }

    /**
     * Step 4: Complete QC Grading (Grade A / Grade B / Reject), compute actual unit COGS,
     * receive Finished Goods into StockLedger, and post balanced WIP -> Finished Goods + CMT Payable journal.
     *
     * @param  list<array{product_variant_id: string, qty_grade_a: int, qty_grade_b: int, qty_reject: int, defect_notes?: string|null}>  $qcLines
     */
    public function completeQc(
        ProductionOrder $order,
        array $qcLines,
        ?string $userId = null,
    ): ProductionOrder {
        if (! in_array($order->status, ['cutting', 'sewing', 'finishing', 'qc_inspection'], true)) {
            throw ValidationException::withMessages([
                'status' => "SPK #{$order->spk_number} belum siap diselesaikan QC dari status '{$order->status}'.",
            ]);
        }

        $totalGradeA = 0;
        $totalGradeB = 0;
        $totalReject = 0;

        foreach ($qcLines as $line) {
            $totalGradeA += max(0, (int) $line['qty_grade_a']);
            $totalGradeB += max(0, (int) $line['qty_grade_b']);
            $totalReject += max(0, (int) $line['qty_reject']);
        }

        $totalInspected = $totalGradeA + $totalGradeB + $totalReject;
        if ($totalInspected > $order->actual_cut_qty) {
            throw ValidationException::withMessages([
                'qc_lines' => "Total hasil QC ({$totalInspected} pcs) melebihi hasil potong aktual ({$order->actual_cut_qty} pcs).",
            ]);
        }

        $totalSellable = $totalGradeA + $totalGradeB;
        if ($totalSellable <= 0) {
            throw ValidationException::withMessages(['qc_lines' => 'Minimal ada 1 pcs barang layak jual (Grade A/B).']);
        }

        return DB::transaction(function () use ($order, $qcLines, $totalSellable, $userId): ProductionOrder {
            $cmtTotalCost = $order->actual_cut_qty * $order->cmt_rate_per_pcs_minor;
            $totalProductionCost = $order->material_cost_minor + $cmtTotalCost + $order->finishing_cost_minor;
            $actualUnitCogs = (int) round($totalProductionCost / $totalSellable);

            /** @var Warehouse $targetWarehouse */
            $targetWarehouse = Warehouse::query()->findOrFail($order->target_warehouse_id);
            $stockLines = [];

            foreach ($qcLines as $line) {
                /** @var ProductVariant $variant */
                $variant = ProductVariant::query()->with(['style', 'colorway'])->findOrFail($line['product_variant_id']);
                $qtyA = max(0, (int) $line['qty_grade_a']);
                $qtyB = max(0, (int) $line['qty_grade_b']);
                $qtyRej = max(0, (int) $line['qty_reject']);

                ProductionQcResult::query()->create([
                    'organization_id' => $order->organization_id,
                    'production_order_id' => $order->id,
                    'product_variant_id' => $variant->id,
                    'qty_grade_a' => $qtyA,
                    'qty_grade_b' => $qtyB,
                    'qty_reject' => $qtyRej,
                    'defect_notes' => $line['defect_notes'] ?? null,
                    'inspected_by' => $userId,
                    'inspected_at' => now(),
                ]);

                if ($qtyA > 0) {
                    $stockLines[] = [
                        'product_variant_id' => $variant->id,
                        'quantity' => $qtyA,
                        'unit_cost_minor' => $actualUnitCogs,
                    ];
                }

                if ($qtyB > 0) {
                    $gradeBVariant = $this->matrixService->syncMatrix(
                        style: $variant->style,
                        colorways: [[
                            'color_code' => $variant->colorway->color_code,
                            'color_name' => $variant->colorway->color_name,
                            'hex_code' => $variant->colorway->hex_code,
                        ]],
                        sizes: [$variant->size_code],
                        grade: 'B',
                    )->firstOrFail();

                    $stockLines[] = [
                        'product_variant_id' => $gradeBVariant->id,
                        'quantity' => $qtyB,
                        'unit_cost_minor' => $actualUnitCogs,
                    ];
                }
            }

            if ($stockLines !== []) {
                $this->stockLedger->recordBatch(
                    warehouse: $targetWarehouse,
                    type: StockMovementType::InProductionQc,
                    lines: $stockLines,
                    referenceType: 'production_order',
                    referenceId: $order->id,
                    referenceCode: $order->spk_number,
                    userId: $userId,
                );
            }

            $journalLines = [
                ['account_code' => '1143', 'debit_minor' => $totalProductionCost, 'memo' => "Barang Jadi SPK {$order->spk_number}"],
            ];
            if ($order->material_cost_minor > 0) {
                $journalLines[] = ['account_code' => '1142', 'credit_minor' => $order->material_cost_minor, 'memo' => "Tutup WIP {$order->spk_number}"];
            }
            $vendorPayable = $cmtTotalCost + $order->finishing_cost_minor;
            if ($vendorPayable > 0) {
                $journalLines[] = ['account_code' => '2110', 'credit_minor' => $vendorPayable, 'memo' => "Hutang Makloon CMT {$order->spk_number}"];
            }

            if (count($journalLines) >= 2) {
                $this->journalService->post(
                    organizationId: $order->organization_id,
                    entryDate: now(),
                    description: "Penyelesaian QC & Barang Jadi — {$order->spk_number}",
                    lines: $journalLines,
                    sourceType: 'production_order',
                    sourceId: $order->id,
                    userId: $userId,
                    allowSmallRoundingVariance: true,
                );
            }

            $order->update([
                'status' => 'completed',
                'actual_unit_cogs_minor' => $actualUnitCogs,
            ]);

            return $order->fresh() ?? $order;
        });
    }
}
