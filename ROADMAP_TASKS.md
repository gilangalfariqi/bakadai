# 🗺️ Roadmap & Task Checklist Implementasi Fashion OS (FOS) — 3 Release Waves
### **Stack: Laravel (PHP 8.4) + Octane FrankenPHP + Inertia.js v2 + React 19 + PostgreSQL 17 RLS**

Checklist ini disusun oleh Senior PM & Principal SE dalam **3 Gelombang Rilis (*Release Waves*)** agar produk dapat segera divalidasi oleh seller nyata (*Time-to-Market* cepat) tanpa mengorbankan kedalaman *edge case* transaksi dan akuntansi.

> **Strategi Beachhead PM**: Pada **Wave 1 (MVP v1.0)**, prioritaskan 1 segmen awal (*Marketplace & Boutique Seller* yang fokus pada Kode Barang, Tracking In/Out, Analisis Laku/Deadstock, & Pembukuan Anti-Boncos) hingga siap dipakai harian di produksi. Baru perluas ke **Wave 2 (Grosir Pasar Tanah Abang & POS Offline)** dan **Wave 3 (Manufaktur CMT, AI Suite, & GEO)** setelah core stabil.

---

## 🌊 WAVE 1 — Core MVP v1.0: Seller Operations, Stock Intelligence & Auto-Bookkeeping (Minggu 1–5)

### Phase 0 — Unified Monolith Foundation, Octane-Safe RLS & SaaS Core (Minggu 1)
- [x] Inisialisasi project Laravel terbaru (PHP 8.4/8.3+) + **Laravel Octane (FrankenPHP)** + **Inertia.js v2 + React 19 + TypeScript 5.8 + Tailwind CSS v4 (`shadcn/ui`)**.
- [x] Pasang jembatan *End-to-End Type Safety*: `spatie/laravel-data` (`#[TypeScript]`) + `spatie/laravel-typescript-transformer` + `laravel/wayfinder`.
- [x] Konfigurasi `docker-compose.yml` (FrankenPHP `--workers=4`, Horizon, PostgreSQL 17 dengan `01-roles.sql` `fos_owner`/`fos_app`, Redis 7.4, Cloudflare R2/MinIO, & n8n) + Dockerfile 3-stage (`php-builder` → `frontend` → `production`).
- [x] Implementasikan `Scoped TenantContext`, HTTP Middleware `SetOctaneTenantContext` (`set_config(..., false)` + `finally` reset + Octane `RequestTerminated`), **Horizon Job Middleware `SetJobTenantContext`**, Eloquent Global Scope `BelongsToOrganization`, `RowLevelSecurity`, `Idempotency`, `RequireOwnerPin` (dengan **rate-limit 5x gagal → lockout 15 menit**), dan **UUIDv7** (`softDeletes` pada `organizations`).
- [x] Setup **3 Feature Flags Modular (`Laravel Pennant`)**: `marketplace-mode`, `wholesale-pasar-mode`, `garment-manufacturing` + skema SaaS `plans` & `subscriptions` (*grace period read-only*) + 9 Role RBAC Fashion.

### Phase 1 — Onboarding < 5 Menit, Kode Barang Pintar, Bundling & 3D SKU Matrix (Minggu 2)
- [x] Buat migrasi UUIDv7 ber-RLS: `sales_channels` (multi-akun toko), `collections`, `product_styles`, `style_colorways`, `product_variants` (`sku`, `short_code` `#04SL`, `is_core_size`, `barcode`), `product_bundles`, `bundle_items`, `marketplace_import_batches`, dan `marketplace_column_mappings`.
- [x] Bangun **1-Click Importer Excel Shopee / TikTok Shop** berbasis `spatie/simple-excel` (OpenSpout streaming) dengan **Flexible Column Mapping UI** + tombol **Demo Sandbox Toggle**.
- [x] Bangun generator matriks 3D `Artikel × Warna × Ukuran` (`POST /dashboard/styles/{style}/matrix`), komponen React `<MatrixOrderGrid />`, `<CameraBarcodeScanner />` (`html5-qrcode` / `BarcodeDetector`), dan `<HangtagThermalPrinter />` (`bwip-js` + `qrcode` + **ESC/POS WebBluetooth / RawBT Android**).

### Phase 2 — Track Barang Masuk/Keluar (Master Enum), Brankas Resi & Analisis Laku vs Deadstock (Minggu 3)
- [x] Buat migrasi ber-RLS: `warehouses`, `suppliers`, `inventory_balances`, `stock_movements` (*append-only trigger* + `balance_after`), `shipment_return_evidences` (unik per `platform_order_sn`), dan **`sku_daily_metrics`** (tabel agregasi harian Horizon).
- [x] Implementasikan **Master Enum `StockMovementType`** (18 kategori seragam) dan `StockLedger` (*deadlock-free sorted `lockForUpdate()`* + HPP *Moving Average* di level `(organization_id, product_variant_id)` + *explode* `product_bundles`).
- [x] Bangun halaman **Scan Barang Masuk/Keluar**, **Sisa Stok Matriks & Kartu Stok Digital**, serta **Brankas Resi Retur COD** (upload bukti unboxing ke R2).
- [x] Bangun job agregasi malam `sku_daily_metrics` + dashboard **Analisis Paling Laku vs Tidak Laku (`Inertia::defer`)**: Matriks `ABC × FSN`, *Countdown Hari Habis*, deteksi **Size Pincang (*Broken Size*)**, nominal *Frozen Cash Deadstock*, & tombol rekomendasi aksi.

### Phase 3 — Pembukuan End-to-End, Rekonsiliasi Multi-Akun Marketplace & Simulator Anti-Boncos (Minggu 4)
- [x] Seed **Apparel & Retail COA** (termasuk akun `6990 Selisih Pembulatan`) dan bangun `AutomatedJournalService` (*Mode Mudah Seller* → *Jurnal Double-Entry* di *Mode Akuntan*) + **`accounting_period_locks`** (Tutup Buku Bulanan anti-backdating).
- [x] Bangun modul **Rekonsiliasi Pencairan Marketplace (`marketplace_settlements`)** per `sales_channel_id` dengan anti-double counting berbasis `platform_order_sn`: pantau *escrow*, potong otomatis Biaya Admin, Komisi Affiliate, Voucher, Selisih Ongkir, serta catat Biaya Iklan (Ads) & Packing.
- [x] Tambahkan widget **"Dompet Modal Wajib Restock (*Sinking Fund*)" vs "Laba Bebas Pakai"** di Overview Owner.
- [x] Bangun **Simulator Harga Jual, Diskon & Bundling Anti-Boncos** serta ekspor `.xlsx`/`.csv` & laporan: **Laba-Rugi Bersih Asli, Arus Kas, Neraca, Hutang/Piutang, & Rekap Pajak UMKM 0,5% (PP 55)**.

### Phase 4 — MVP Production Launch, Coolify Deploy, Backup R2 & WA Digest (Minggu 5)
- [x] Siapkan pipeline CI/CD GitHub Actions (`.github/workflows/ci.yml`), Scheduler agregasi malam `sku_daily_metrics` (`01:00 WIB`), Navigasi Sidebar Adaptif Pennant, & **Dashboard Overview Owner** siap deploy ke **Coolify VPS (Min. 8GB RAM NVMe)**.
- [x] Bangun endpoint webhook **n8n** (`/api/internal/n8n/daily-digest` dengan proteksi `X-N8N-Secret`) + template workflow `infra/n8n/daily-wa-digest-workflow.json` pukul 21:00 WIB untuk **Laporan Malam Otomatis ke WhatsApp Owner (CEO Daily Digest)**.
- [ ] Uji coba beta bersama 5–10 seller fashion nyata dan ukur metrik *Time-to-First-SKU* & *D7 Retention* (pasca deploy ke VPS produksi).

---

## 🌊 WAVE 2 — v1.5 Expansion: Kasir Toko/Pasar PWA, Grosir Tanah Abang & Pre-Order (Minggu 6–8)

### Phase 5 — Kasir POS Offline-Tolerant, Split Payment & Modul Grosir Pasar (`wholesale-pasar-mode`)
- [x] Konfigurasi antrean lokal browser (`client_uuid` + `POST /internal/pos/offline-sync`) untuk **Kasir Toko Fisik, Pasar & Bazaar POS** lengkap dengan **`sales_payments` (*Split Payment*)**, **Tutup Kasir Harian (`DailyCashClosing`)**, & **Offline Sync Conflict Policy** (`STOCK_DISCREPANCY_REVIEW`).
- [x] Bangun **Modul Grosir Pasar (Gaya Tanah Abang)**:
  - `product_pack_tiers` + **`product_pack_tier_items`** (definisi varian spesifik per Seri/Lusin/Kodi/Bal) dengan harga berjenjang & **Kasir Nego Harga + Pengaman *Floor Price* (PIN Owner, wajib online)**.
  - **Buku Kasbon / Nota Gantung / Tempo Langganan** (`customer_credit_accounts` + cicilan parsial FIFO + alarm limit piutang + 1-klik *Statement of Account* ke WA).
  - **Cetak Label Karung Kargo (`Koli 1/3`) & Ongkos Porter**, **Runner Kios-ke-Gudang (`kiosk_restock_requests` + penanganan `discrepancy_qty`)**, serta **Katalog WA Privat Harga Grosir** (`/catalog/wholesale/{slug}`).
- [x] Bangun skema **Pre-Order (PO) & DP Waiting List (`pre_orders`)**, **Konsinyasi**, serta dukungan **Tukar Ukuran (*Size-Swap*) / Tukar Seri**.

---

## 🌊 WAVE 3 — v2.0 Enterprise & Differentiators (Post-PMF)

### Phase 6 — Manufaktur Garmen: Kain Roll, BOM, SPK Konveksi/CMT & Borongan (`garment-manufacturing`)
- [x] Bangun modul `raw_materials`, `fabric_rolls` (*Lot/Shade Batch*), `bom_lines`, `cmt_vendors`, `production_orders` (SPK), dan `production_qc_results`.
- [x] Implementasikan alur `issue-rolls` (`lot_shade_warning` + Jurnal WIP) → `record-cutting` (*Fabric Wastage % > 5% alert*) → `complete-qc` (`in_production_qc` Grade A/B/Reject & HPP Aktual + Jurnal WIP → FG & Hutang Makloon CMT).

### Phase 7 — Fashion AI Copilot, QR Garment Passport & GEO Visibility
- [x] Implementasikan `GeminiFashionAiService` (dengan *heuristic fallback* & kuota bulanan paket langganan): **AI OCR Nota Belanja & Surat Jalan Kain**, **AI Merchandising/Costing Copilot**, dan **Voice Stock Opname Gudang**.
- [x] Bangun halaman publik **QR Digital Garment Passport (`/passport/{code}`)** tanpa membocorkan HPP & audit **Fashion GEO (`ProductGroup` `variesBy` + NLP Fit-Feedback Review)**.
