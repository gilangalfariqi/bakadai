# 🏗️ Arsitektur Sistem, Skema Database (UUIDv7 + RLS) & Matriks RBAC
## **Fashion OS (FOS) — FrankenPHP + Laravel Octane + Inertia.js v2 Technical Design**

Dokumen ini menjadi acuan teknis (*Single Source of Truth*) untuk arsitektur **Modern Monolith** menggunakan **Laravel (PHP 8.4) + Octane FrankenPHP + Inertia.js v2 + React 19 (TypeScript 5.8) + PostgreSQL 17 RLS**.

---

## 1. Diagram Arsitektur Sistem (Unified FrankenPHP Monolith)

```mermaid
flowchart TB
    subgraph Client["Browser, Mobile PWA & Store Hardware"]
        PWA["React 19 + Inertia v2 SPA / PWA<br/>(Seller Dashboard • Matrix Grid • Margin Simulator)"]
        POS["Boutique POS & Gudang Scanner<br/>(USB Barcode • Kamera HP @zxing • Offline IndexedDB Queue)"]
        DPP["Public QR Garment Passport<br/>(/passport/{code})"]
    end

    subgraph Edge["Cloudflare Edge (Free Tier)"]
        WAF["Cloudflare WAF, DDoS Shield, SSL & Asset CDN"]
    end

    subgraph AppServer["Single Cloud VPS — Managed via Coolify"]
        subgraph Franken["FrankenPHP (Go + Caddy) — Laravel Octane Workers"]
            MW["Octane-Safe Security Pipeline<br/>(Auth • Scoped TenantContext • SET LOCAL RLS • Idempotency • Owner PIN Gate)"]
            Bridge["Type-Safe Inertia v2 Bridge<br/>(Spatie Laravel Data DTO -> Auto TypeScript + Wayfinder Routes + Deferred Props)"]
            Domains["Domain Modules<br/>(Catalog Matrix • StockLedger In/Out • ABC-FSN Analytics • Auto-Bookkeeping • CMT Production • GEO & Gemini AI)"]
        end
        Horizon["Laravel Horizon & Scheduler<br/>(Shopee/TikTok Excel Import • Nightly Encrypted Backup • Pulse Metrics)"]
        PG[("PostgreSQL 17<br/>UUIDv7 Keys + Forced RLS (fos_owner / fos_app)<br/>+ Append-Only Stock Card & Journal Triggers")]
        Redis[("Redis 7.4 / Valkey<br/>Locks, Queues & Sessions")]
        N8N["Self-Hosted n8n<br/>(21:00 WA Owner Digest & Low-Stock Alert)"]
    end

    R2[("Cloudflare R2 (S3)<br/>WebP Product Photos • Unboxing Return Evidence • Encrypted DB Backups")]

    PWA & POS & DPP --> WAF --> MW --> Bridge --> Domains
    Domains --> PG & Redis & R2
    Horizon --> PG & Redis & R2
    N8N -->|Internal Webhook/API| MW
```

---

## 2. Struktur Direktori Project (`fashion-os/` — Unified Laravel + Inertia React Repo)

Dengan menyatukan Backend dan Frontend melalui **Inertia.js v2**, kita menghilangkan duplikasi dua aplikasi terpisah, menghemat 50% RAM VPS, dan mendapatkan *end-to-end type safety* otomatis:

```text
fashion-os/
├── .agents/
│   └── skills/                                     # 9 Modul SKILL.md untuk AI Coding Agent
│       ├── tenant-rls-migration/SKILL.md
│       ├── octane-security-and-deploy/SKILL.md
│       ├── fashion-sku-matrix/SKILL.md
│       ├── seller-inventory-intelligence/SKILL.md
│       ├── seller-end-to-end-bookkeeping/SKILL.md
│       ├── wholesale-pasar-pos/SKILL.md            # Khusus Grosir & Toko Fisik (Seri/Kodi, Kasbon, Kargo, Runner)
│       ├── garment-cmt-production/SKILL.md
│       ├── fashion-ai-copilot/SKILL.md
│       └── fashion-geo-visibility/SKILL.md
├── .github/workflows/ci.yml                        # CI: Pest RLS + Larastan + Pint + TypeScript + Vite Build
├── AGENTS.md                                       # Konstitusi AI Agent (salin juga sebagai CLAUDE.md)
├── PRD.md                                          # Product Requirements Document
├── app/
│   ├── Data/                                       # Spatie Laravel Data DTOs (#[TypeScript] auto-exported!)
│   ├── Http/
│   │   ├── Controllers/                            # Inertia Page Controllers + Public Passport + Webhook API
│   │   └── Middleware/
│   │       ├── HandleInertiaRequests.php           # Shared auth, org, feature flags (Pennant) & flash toasts
│   │       ├── SetOctaneTenantContext.php          # Scoped TenantContext + Transaction-safe RLS config
│   │       ├── RequireOwnerPin.php                 # Verifikasi PIN 6-Digit Owner untuk aksi sensitif
│   │       └── Idempotency.php
│   ├── Models/                                     # Eloquent Models (HasUuids -> UUIDv7 + BelongsToOrganization)
│   ├── Modules/
│   │   ├── Authorization/                          # 9 Fashion Roles, Granular Permissions & RoleMatrix
│   │   ├── Catalog/                                # Smart Item Code, Short Code (#04SL), 3D Matrix & Shopee Importer
│   │   ├── Inventory/                              # StockLedger (15 In/Out types), Moving Avg COGS, Return Resi Vault
│   │   ├── Analytics/                              # Best-Seller vs Deadstock (ABC×FSN), Broken-Size & Sinking Fund
│   │   ├── Bookkeeping/                            # Auto-Pilot Journal Engine, Marketplace Settlement, UMKM Tax 0.5%
│   │   ├── Sales/                                  # Boutique POS, Daily Cash Closing, Pre-Order (PO) & Size-Swap
│   │   ├── Production/                             # (Feature-Flagged via Pennant) Fabric Rolls, BOM & SPK Makloon CMT
│   │   ├── Geo/                                    # Schema.org ProductGroup Validator & Fit-Feedback Review NLP
│   │   ├── Tenancy/                                # Scoped TenantContext (100% Octane Memory-Leak Safe!)
│   │   └── Security/                               # DataClassificationRegistry (Hides HPP from Cashier/SPG)
│   ├── Services/Ai/GeminiFashionAiService.php      # Vision OCR Nota/Kain, Merch Copilot & Voice Opname
│   └── Support/Database/RowLevelSecurity.php
├── database/
│   ├── migrations/                                 # PostgreSQL 17 UUIDv7 + Forced RLS + Append-Only Triggers
│   └── seeders/                                    # Apparel COA Seeder + Nusantara Atelier Demo Sandbox Seeder
├── resources/
│   └── js/                                         # React 19 + TypeScript 5.8 + Tailwind v4 + shadcn/ui
│       ├── Pages/
│       │   ├── Welcome.tsx                         # Editorial Landing Page & Kalkulator Margin Fashion
│       │   ├── Public/Passport.tsx                 # Public QR Garment Passport & Smart Care Label
│       │   └── Dashboard/
│       │       ├── Overview.tsx                    # Laba Bersih Hari Ini, Dompet Modal Restock & Alert Kritis
│       │       ├── Onboarding/ImportMarketplace.tsx# 1-Click Import Excel Produk Shopee / TikTok Shop
│       │       ├── Catalog/                        # Collections, Styles & 3D Variant Matrix
│       │       ├── Stock/InOutScanner.tsx          # Scan Cepat Barang Masuk/Keluar & Resi Retur (USB + Kamera HP)
│       │       ├── Stock/BalanceAndCard.tsx        # Sisa Stok Matriks, Kartu Stok Digital & Alert Size Pincang
│       │       ├── Analytics/VelocityAbcFsn.tsx    # Produk Paling Laku vs Deadstock + Rekomendasi Bundling/Restock
│       │       ├── Pos/BoutiqueCashier.tsx         # Kasir POS Offline-Tolerant, Tutup Shift & Antrean Pre-Order
│       │       ├── Bookkeeping/                    # Mode Mudah Seller, Rekonsiliasi Marketplace, Laba Rugi, Pajak 0.5%
│       │       ├── Tools/MarginSimulator.tsx       # Kalkulator Harga Jual, Diskon & Affiliate Anti-Boncos
│       │       ├── Production/                     # (Pennant Toggle) Kain Roll, BOM & Kanban SPK Konveksi
│       │       └── AiAndGeo/                       # Merch Copilot, Voice Opname & AI Shopping Visibility
│       ├── Components/
│       │   ├── MatrixOrderGrid.tsx                 # Tabel input cepat Warna × Ukuran (@tanstack/react-table)
│       │   ├── CameraBarcodeScanner.tsx            # Pemindai kamera HP (@zxing/browser)
│       │   ├── HangtagThermalPrinter.tsx           # Cetak stiker barcode Code-128 & QR Care Label
│       │   ├── OwnerPinModal.tsx                   # Konfirmasi PIN 6-Digit Owner untuk diskon besar/koreksi stok
│       │   ├── ExportToolbar.tsx                   # Native .xlsx (ExcelJS) & Official A4 PDF
│       │   └── ReportFilterBar.tsx
│       └── types/generated.d.ts                    # Auto-generated dari PHP DTOs (Spatie TypeScript Transformer)
├── infra/
│   ├── docker/frankenphp/Dockerfile                # Multi-stage Production FrankenPHP (PHP 8.4 + Caddy + Octane)
│   └── docker/postgres/init/01-roles.sql           # Inisialisasi fos_owner & fos_app
└── docker-compose.yml                              # Stack Lokal & Template Coolify (FrankenPHP, Horizon, PG17, Redis, n8n)
```

---

## 3. Standar Database PostgreSQL 17 (UUIDv7 + Octane-Safe RLS)

1. **Wajib UUIDv7 (`HasUuids` di Laravel 12+)**:
   Seluruh *Primary Key* menggunakan **UUIDv7** (berurutan berdasarkan timestamp milidetik). Berbeda dari UUIDv4 acak yang merusak performa indeks saat data membesar, UUIDv7 membuat *insert* dan *range scan* pada jutaan baris `stock_movements` dan `journal_entry_lines` di PostgreSQL 17 secepat `BIGSERIAL` tanpa membocorkan jumlah urutan ID toko!
2. **Deadlock-Free Stock Locking**:
   Saat checkout beberapa SKU sekaligus di POS/Grosir, selalu **urutkan array `product_variant_id` secara ascending (`sort()`) terlebih dahulu** sebelum memanggil `SELECT ... FROM inventory_balances WHERE product_variant_id IN (...) FOR UPDATE`. Ini menjamin **0% kemungkinan PostgreSQL Deadlock** pada jam sibuk *flash sale*.

### Tambahan Tabel Operasional, SaaS & Grosir (Senior PM & Principal SE Additions)

Selain tabel inti (`collections`, `product_styles`, `style_colorways`, `product_variants`, `raw_materials`, `fabric_rolls`, `bom_lines`, `production_orders`, `warehouses`, `inventory_balances`, `stock_movements`, `marketplace_settlements`, `daily_cash_closings`, `pre_orders`, `accounts`, `journal_entries`, `journal_entry_lines`), lengkapi skema PostgreSQL 17 ber-RLS dengan tabel-tabel kunci berikut:

1. **Fondasi SaaS & Multi-Channel (`plans`, `subscriptions`, `sales_channels`)**:
   * **`plans` & `subscriptions`**: Mengatur kuota per paket (`max_skus`, `max_warehouses`, `max_users`, `monthly_ai_ocr_quota`), status langganan (`trial`, `active`, `past_due_grace`, `read_only_locked`), serta integrasi webhook Midtrans/Xendit. Saat `read_only_locked`, seller tetap bisa melihat dan mengekspor laporan pembukuan/stoknya.
   * **`sales_channels` (Multi-Akun Toko)**: `id`, `organization_id`, `channel_type` (`shopee`, `tiktok_shop`, `tokopedia`, `lazada`, `pos_store`, `whatsapp`, `wholesale`), `account_name` (misal *"Shopee Mall Utama"* vs *"Shopee Outlet"*), `default_admin_fee_bps`, `is_active`. Memungkinkan analisis Laba-Rugi per akun toko.
2. **Bundling, Multi-Payment & Pre-Aggregated Analytics (`product_bundles`, `sales_payments`, `sku_daily_metrics`)**:
   * **`product_bundles` & `bundle_items`**: Mendefinisikan paket promo/bundling (1 SKU Bundling → beberapa `product_variant_id` + `qty_per_bundle`). Saat terjual, `StockLedger` otomatis memecah (*explode*) potongan stok ke tiap varian fisik dan menjumlahkan HPP masing-masing.
   * **`sales_payments`**: Mendukung *Split Payment* pada 1 nota POS/Grosir (`sales_order_id`, `payment_method` [`cash`, `qris`, `bank_transfer`, `tempo_kasbon`], `amount_minor`, `reference_no`, `paid_at`).
   * **`sku_daily_metrics`**: Tabel agregasi harian yang diisi terjadwal oleh Horizon (`organization_id`, `product_variant_id`, `metric_date`, `qty_sold`, `gross_revenue_minor`, `cogs_minor`, `abc_class`, `fsn_class`, `days_of_supply`, `is_broken_size`, `frozen_cash_minor`) agar dashboard `Inertia::defer()` selalu instan `< 50ms`.
3. **Kunci Periode Akuntansi (`accounting_period_locks`)**:
   * `id`, `organization_id`, `locked_until_date`, `locked_by`, `notes`. Mencegah input/revisi transaksi mundur (*backdated*) pada bulan yang sudah tutup buku dan dilaporkan pajak UMKM 0,5%-nya.
4. **`shipment_return_evidences` (Brankas Resi & Bukti Retur COD / Klaim Marketplace)**:
   * `id`, `organization_id`, `sales_channel_id`, `platform_order_sn` (*Unique per org+channel untuk anti-double counting*), `tracking_number` (*Indexed*), `sales_order_id`, `status` (`shipped`, `returned_intact`, `returned_damaged`, `dispute_claimed`), `outbound_scanned_by`, `return_unboxing_media_url` (foto/video pendek di Cloudflare R2), `condition_notes`, `inspected_at`.
5. **`organizations.settings` & `owner_security_pin_hash` (Feature Flags Pennant, PIN Owner & Sinking Fund)**:
   * **3 Feature Flags Modular (`Laravel Pennant`)**: `marketplace-mode`, `wholesale-pasar-mode`, dan `garment-manufacturing` (dapat dikombinasikan bebas). Tabel `organizations` wajib memakai `softDeletes()` (bukan hard-delete).
   * `owner_pin_hash`: Hash bcrypt PIN 6-digit Owner, dilindungi rate limit ketat (**maks 5x gagal → lockout 15 menit + alert WA Owner**).
   * **Kalkulasi Real-Time `Restock Sinking Fund` (Dompet Modal Restock Wajib Diamankan)**:
     $$\text{Dana Wajib Restock} = \sum_{\text{terjual belum restock}} (\text{Qty Sold} \times \text{Replacement Unit Cost}) - \text{PO Deposit Paid}$$
6. **`marketplace_import_batches` & `marketplace_column_mappings`**:
   * Melacak riwayat *1-Click Import Excel Shopee / TikTok Shop*, menyimpan **template pemetaan kolom fleksibel** (antisipasi perubahan format Excel marketplace), serta memetakan `external_platform_sku` ke `product_variant_id` (atau `product_bundle_id`) dengan kunci anti-duplikasi berbasis `platform_order_sn`.
7. **Tabel Khusus Pedagang Grosir & Toko Fisik (Gaya Tanah Abang — Feature Flag `wholesale-pasar-mode`)**:
   * **`product_pack_tiers` & `product_pack_tier_items`**:
     - `product_pack_tiers`: `id`, `organization_id`, `product_style_id`, `uom_type` (`pcs`, `seri`, `lusin`, `kodi`, `bal`), `pcs_multiplier` (`1`, `4/5`, `12`, `20`, `100`), `min_qty_packs`, `tier_price_per_pcs_minor`, `floor_price_per_pcs_minor` *(batas harga bawah nego kasir; di bawah ini wajib PIN Owner!)*.
     - `product_pack_tier_items`: `id`, `organization_id`, `product_pack_tier_id`, `product_variant_id`, `qty_per_pack` — mendefinisikan **varian warna/ukuran spesifik** di dalam 1 Seri (baik 1 Model × 4 Warna All Size maupun 1 Warna × S/M/L/XL) agar `StockLedger` tahu persis SKU mana yang dipotong.
   * **`customer_credit_accounts` & `ar_installment_payments` (Buku Kasbon / Nota Gantung / Tempo)**:
     - `customer_credit_accounts`: `customer_id`, `credit_limit_minor`, `default_tempo_days` (`7`, `14`, `30`), `current_outstanding_minor`, `overdue_amount_minor`, `is_blocked_at_pos`.
     - `ar_installment_payments`: `invoice_id`, `customer_id`, `amount_paid_minor`, `payment_method` (`cash`, `transfer_bca`, `qris`), `paid_at`, `received_by`, `proof_url`.
   * **`cargo_dispatches` (Pengiriman Kargo Darat/Laut & Label Karung Koli)**:
     - `id`, `organization_id`, `sales_order_id`, `cargo_provider_name` (*Indah Cargo, Baraka, Mex, Dakota*), `recipient_shop_name`, `destination_city`, `koli_total` (`INT`, misal `3` karung), `total_kodi_or_pcs`, `porter_fee_minor`, `porter_charged_to` (`buyer` / `store_expense`), `waybill_no`, `dispatched_at`.
   * **`kiosk_restock_requests` (Runner Kios Display ↔ Gudang Penyimpanan)**:
     - `id`, `organization_id`, `from_warehouse_id` (Gudang Utama), `to_kiosk_id` (Kios Blok A), `requested_by`, `fulfilled_by`, `items_json` (daftar SKU, `qty_requested`, `qty_dispatched`, `qty_received`, `discrepancy_qty`), `status` (`requested`, `packing`, `on_runner`, `received`, `received_with_discrepancy`), `received_at`.

### Master Enum `StockMovementType` (Single Source of Truth — 17 Kategori)
Seluruh modul (`Inventory`, `Sales`, `Wholesale`, `Production`) **wajib** memakai nilai enum yang identik berikut:
* **Inbound (`+`)**: `in_supplier_po`, `in_production_qc`, `in_customer_return`, `in_exchange_swap`, `in_transfer_branch`, `in_opname_surplus`.
* **Outbound (`-`)**: `out_sale_pos`, `out_sale_online`, `out_sale_wholesale`, `out_consignment`, `out_endorse_sample`, `out_exchange_swap`, `out_transfer_branch`, `out_return_to_vendor`, `out_damaged_reject`, `out_opname_shortage`, `out_transit_discrepancy`, `out_production_issue` *(bahan baku kain/trims keluar ke WIP CMT)*.

---

## 4. Peta Rute Aplikasi (Unified Inertia `routes/web.php` + Webhook `routes/api.php`)

> **Konvensi Monolith**: Seluruh halaman SPA React dan endpoint JSON interaktif milik frontend sendiri (lookup barcode, AI OCR, generate matrix) berada di **`routes/web.php`** (memanfaatkan sesi cookie + CSRF Inertia/Axios tanpa perlu dual-auth token). **`routes/api.php`** hanya untuk webhook eksternal (`n8n`, Midtrans/Xendit) dengan Sanctum/HMAC.

| Kelompok | Jenis Rute | Endpoint / Halaman Utama | Fitur Unggulan |
| :--- | :---: | :--- | :--- |
| **Onboarding Cepat** | Inertia (`web`) | `GET\|POST /onboarding/store-profile`<br/>`POST /onboarding/import-marketplace` | Pilih 1 atau gabungan 3 flag Pennant (`marketplace-mode`, `wholesale-pasar-mode`, `garment-manufacturing`) + Import Excel fleksibel. |
| **Kode Barang & Matriks** | Inertia & JSON (`web`) | `/dashboard/styles`, `POST /dashboard/styles/{style}/matrix`<br/>`GET /internal/variants/lookup?q={code}` | Generator Kode Barang + Short Code `#04SL` + Paket Bundling + Harga Seri/Lusin/Kodi + Barcode Thermal + pencarian kilat `< 50ms`. |
| **Barang Masuk/Keluar & Resi** | Inertia (`web`) | `/dashboard/stock/in-out`<br/>`/dashboard/stock/balances`<br/>`/dashboard/stock/returns-resi` | Scan masuk/keluar 17 kategori (USB/Kamera HP), Kartu Stok Digital, & scan resi paket retur COD + bukti unboxing R2. |
| **Analisis Laku vs Deadstock** | Inertia `defer` (`web`) | `/dashboard/analytics/products` | Membaca `sku_daily_metrics`: Peringkat Laba Bersih & Pcs, Countdown Hari Habis, Alert **Size Pincang**, Matriks `ABC × FSN`, & Frozen Cash Deadstock. |
| **Pembukuan End-to-End** | Inertia (`web`) | `/dashboard/bookkeeping`<br/>`/dashboard/bookkeeping/settlements`<br/>`/dashboard/bookkeeping/period-locks`<br/>`/dashboard/tools/margin-simulator` | Mode Mudah Seller → Auto-Jurnal, Rekonsiliasi Multi-Akun Marketplace & Iklan, Tutup Buku Bulanan, Dompet Modal Restock, Laba Rugi, Arus Kas, Neraca, & Pajak UMKM 0,5%. |
| **Kasir POS, Grosir Pasar & Kasbon** | Inertia + PWA (`web`) | `/dashboard/pos`, `POST /internal/pos/offline-sync`<br/>`/dashboard/wholesale/kasbon`<br/>`/dashboard/wholesale/cargo-labels`<br/>`/dashboard/kiosk-runner` | Kasir offline-tolerant (dengan *Conflict Review* & ESC/POS Bluetooth), Multi-UOM Seri/Kodi + Nego *Floor Price*, Split Payment, Buku Kasbon/Tempo, Label Kargo `Koli 1/3`, & Runner Kios-Gudang. |
| **Produksi CMT & AI (Wave 3)** | Inertia & JSON (`web`) | `/dashboard/production/*`<br/>`POST /internal/ai/ocr-packing-list`<br/>`POST /internal/ai/voice-opname` | Aktif via Pennant `garment-manufacturing`: Kain Roll (*Lot Shade*), BOM, SPK Konveksi, Susut Potong, QC Grade A/B, & AI Copilot. |
| **Public & External Webhooks** | Public / `api` | `GET /passport/{code}`<br/>`GET /catalog/wholesale/{slug}`<br/>`GET /api/internal/n8n/daily-digest` | Halaman publik QR Care Label, **Katalog WA Privat Harga Grosir** (verifikasi HP langganan), & Webhook laporan malam WA **n8n** (Sanctum/HMAC). |
