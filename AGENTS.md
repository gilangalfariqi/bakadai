# 🤖 AGENTS.md — AI Coding Agent Constitution for Fashion OS (FOS)

> **Kompatibilitas**: File ini berfungsi sebagai konstitusi utama bagi **Google Antigravity**, **Claude Code** (salin juga sebagai `CLAUDE.md`), **Cursor**, dan **GitHub Copilot**. Wajib dibaca sebelum memodifikasi kode apa pun di repositori `fashion-os`.

---

## 1. Arsitektur Terpilih & Versi Tech Stack (Latest Stable Monolith)

**Fashion OS (FOS)** dibangun sebagai **High-Performance Modern Monolith**:
- **Backend & App Server**: **PHP 8.4+** + **Laravel (Latest Stable 12/13)** dijalankan di atas **Laravel Octane + FrankenPHP (Go/Caddy Engine)**.
- **Frontend SPA & PWA**: **Inertia.js v2** + **React 19** + **TypeScript 5.8+** + **Vite 6** + **Tailwind CSS v4** (`shadcn/ui`), menyatu di dalam `resources/js/` (bukan aplikasi Next.js terpisah!).
- **End-to-End Type Safety**: Gunakan **`spatie/laravel-data` (v4)** dengan atribut `#[TypeScript]` + **`laravel/wayfinder`** agar seluruh DTO dan Route PHP otomatis menghasilkan definisi tipe TypeScript di `resources/js/types/generated.d.ts`.
- **Database, Cache & Storage**: **PostgreSQL 17** (Primary Key **UUIDv7** via `HasUuids` + Forced Dual-Role RLS `fos_owner` / `fos_app`), **Redis 7.4+ / Valkey**, dan **Cloudflare R2** (S3-compatible untuk foto katalog WebP & bukti retur).

---

## 2. Lima Hukum Keamanan & Arsitektur Wajib (Non-Negotiable Invariants)

1. **Octane Memory-Leak & Cross-Tenant Bleed Zero-Tolerance**:
   - Karena worker **FrankenPHP / Laravel Octane** tetap hidup di RAM lintas ribuan request, **DILARANG KERAS** menyimpan `organization_id`, `User`, atau data request di dalam properti `static` class atau singleton global!
   - Selalu daftarkan `TenantContext` menggunakan `$this->app->scoped(TenantContext::class, ...)` dan reset pada listener Octane (`RequestTerminated`).
   - Di HTTP Middleware (`SetOctaneTenantContext`), set konteks PostgreSQL menggunakan `SELECT set_config('app.organization_id', ?, false)` (`is_local = false`) dan **wajib** reset kembali ke string kosong `''` di blok `finally` (jangan pakai `is_local = true` di luar `DB::transaction()` karena langsung hilang oleh autocommit!). Di dalam `DB::transaction()` terisolasi, boleh menggunakan `SET LOCAL`.
   - Untuk **Laravel Horizon / Queue Jobs**, **wajib** membungkus setiap job bisnis dengan `SetJobTenantContext` Job Middleware agar konteks RLS tersetel dan dibersihkan per-job, serta pertahankan Eloquent Global Scope `BelongsToOrganization` sebagai *defense-in-depth* lapis kedua.
2. **PostgreSQL Forced RLS, Soft-Delete Tenant & Scoped Uniqueness**:
   - Setiap tabel milik toko **wajib** memiliki `id UUID PRIMARY KEY` (**UUIDv7**), `organization_id UUID NOT NULL`, dan memanggil `RowLevelSecurity::enableTenantPolicy('<table_name>')`.
   - Tabel `organizations` wajib menggunakan `softDeletes()` (dilarang hard-delete di produksi karena tabel ledger `stock_movements` & `audit_logs` memiliki trigger `BEFORE DELETE` anti-hapus).
   - Semua *unique index* bisnis (seperti `sku`, `short_code`, `barcode`, `spk_number`) **wajib di-scope per `organization_id`** (`$table->unique(['organization_id', 'sku'])`).
3. **Immutability Kartu Stok (`StockLedger`) & Jurnal Akuntansi (`AutomatedJournalService`)**:
   - Dilarang mengubah angka `qty_on_hand` secara langsung tanpa melewati `StockLedger::record(...)` dengan **Master Enum `StockMovementType`** yang seragam.
   - HPP *Moving Average* (`avg_unit_cost_minor`) dihitung di level **`(organization_id, product_variant_id)`** (global per SKU dalam 1 toko, bukan per gudang) agar transfer antar gudang tidak menggeser HPP.
   - Sebelum mengunci beberapa SKU sekaligus (`lockForUpdate()`), **wajib urutkan array `product_variant_id` secara ascending (`sort()`)** untuk mencegah PostgreSQL *Deadlock*.
   - Untuk sinkronisasi **POS Offline (`is_offline_sync = true`)**, gunakan `client_uuid` (UUIDv7 dari browser) sebagai `Idempotency-Key` dan izinkan menembus stok negatif sementara + memicu alert `STOCK_DISCREPANCY_REVIEW` agar transaksi yang uangnya sudah diterima kasir tidak tersangkut.
   - Setiap jurnal di `journal_entries` wajib tervalidasi `SUM(debit_minor) === SUM(credit_minor)` dalam integer **`BIGINT` Rupiah** (`brick/money`, nol toleransi terhadap `float`!), dengan akun `6990 Selisih Pembulatan (Rounding Variance)` untuk sisa pembulatan `Rp 1–5`, serta dilindungi **`accounting_period_locks`** (tutup buku bulanan anti-backdating).
   - Tabel `stock_movements`, `journal_entry_lines`, dan `audit_logs` dilindungi trigger PostgreSQL anti-`UPDATE` & anti-`DELETE`.
4. **Perlindungan Data Sensitif Seller & PIN 6-Digit Owner**:
   - HPP modal (`base_cost_minor`, `avg_unit_cost_minor`, `actual_unit_cogs_minor`) dan laporan Laba-Rugi diklasifikasikan sebagai `RESTRICTED` — tidak boleh dikirim dalam Inertia props ke role `sales_pos` (kasir/SPG) atau `warehouse_qc`.
   - Aksi berisiko (*void struk kasir, koreksi kurang stok opname, hapus pengeluaran, diskon manual melebihi batas, harga nego di bawah floor price, kasbon melebihi limit*) wajib melewati middleware `RequireOwnerPin` yang dilengkapi **rate-limit ketat (maks 5x gagal → lockout 15 menit + alert WA Owner)**.
5. **Unified Monolith Routes, Adaptive UX (`Laravel Pennant`) & Deferred Analytics**:
   - Seluruh halaman UI dan endpoint JSON internal SPA (pencarian SKU, AI OCR, generate matrix) berada di **`routes/web.php`** (session auth + CSRF bawaan Inertia/Axios). **`routes/api.php`** khusus untuk webhook eksternal (`n8n`, payment gateway) dengan Sanctum/HMAC.
   - Gunakan 3 Feature Flag standar yang dapat dikombinasikan (`marketplace-mode`, `wholesale-pasar-mode`, `garment-manufacturing`) + *SaaS Plan Entitlements* agar layar tiap tipe seller tetap ringkas.
   - Gunakan `Inertia::defer()` yang membaca tabel pre-agregasi **`sku_daily_metrics`** (+ cache Redis) untuk analitik berat `ABC × FSN` agar dashboard terbuka instan `< 50ms` tanpa membebani PostgreSQL.

---

## 3. Katalog 9 Modul Skills (`.agents/skills/`) — Wajib Dibaca Sesuai Tugas

| Nama Skill | Lokasi File | Kapan Wajib Dibaca |
| :--- | :--- | :--- |
| **`tenant-rls-migration`** | `.agents/skills/tenant-rls-migration/SKILL.md` | Saat membuat migrasi PostgreSQL 17 UUIDv7, Forced RLS, trigger *append-only*, atau `TenantIsolationTest`. |
| **`octane-security-and-deploy`** | `.agents/skills/octane-security-and-deploy/SKILL.md` | Saat menulis Service/Middleware yang aman di **Laravel Octane FrankenPHP**, setup **Coolify VPS**, **Cloudflare WAF/R2**, atau backup terenkripsi harian. |
| **`fashion-sku-matrix`** | `.agents/skills/fashion-sku-matrix/SKILL.md` | Saat membangun Kode Barang Pintar (`sku` + `short_code` `#04SL`), matriks 3D `Color × Size`, Barcode Thermal, Import Excel Shopee/TikTok, atau `<MatrixOrderGrid />`. |
| **`seller-inventory-intelligence`** | `.agents/skills/seller-inventory-intelligence/SKILL.md` | Saat membangun Tracking **Barang Masuk & Keluar** (15 kategori + Scan Kamera HP + Resi Retur COD), **Kartu Stok**, HPP *Moving Average*, deteksi **Size Pincang**, & **Analisis Laku vs Deadstock (`ABC × FSN`)**. |
| **`seller-end-to-end-bookkeeping`** | `.agents/skills/seller-end-to-end-bookkeeping/SKILL.md` | Saat membangun **Pembukuan End-to-End** (*Mode Mudah Seller* → *Auto-Jurnal*), **Rekonsiliasi Marketplace & Iklan**, **Dompet Modal Restock**, **Simulator Anti-Boncos**, Laba-Rugi, Arus Kas, Neraca, & **Pajak UMKM 0,5%**. |
| **`wholesale-pasar-pos`** | `.agents/skills/wholesale-pasar-pos/SKILL.md` | Saat membangun fitur **Pedagang Grosir & Toko Fisik (Tanah Abang/ITC/Klewer)**: jual **Seri/Lusin/Kodi**, Kasir Nego + *Floor Price*, **Buku Kasbon/Tempo & Cicilan**, **Label Karung Kargo (`Koli 1/3`)** + Porter, **Runner Kios-Gudang**, & Katalog WA Privat. |
| **`garment-cmt-production`** | `.agents/skills/garment-cmt-production/SKILL.md` | Saat membangun modul `FabricRolls` (*Lot/Shade*), `BOM`, SPK Makloon/CMT, *Cutting Wastage*, & QC Grade A/B. |
| **`fashion-ai-copilot`** | `.agents/skills/fashion-ai-copilot/SKILL.md` | Saat membangun Gemini Vision OCR Nota/Kain, AI Costing Copilot, Voice Stock Opname, QR Garment Passport, atau laporan malam WA **n8n**. |
| **`fashion-geo-visibility`** | `.agents/skills/fashion-geo-visibility/SKILL.md` | Saat membangun audit JSON-LD `ProductGroup` (`variesBy`), AI Shopping Visibility, & *Fit-Feedback* Review NLP. |

### Katalog Skill Tambahan (UI/UX, Security Audit, & Agent Engineering Workflow)

| Paket / Skill | Lokasi di `.agents/skills/` | Kapan Digunakan |
| :--- | :--- | :--- |
| **`antislop-design`** *(AntiSlopUI)* | `antislop-design/SKILL.md` | Sebelum menulis/review UI web (Tailwind/React) agar bebas dari *AI-slop defaults* dan memenuhi standar kualitas visual & aksesibilitas. |
| **`impeccable`** | `impeccable/SKILL.md` | Penguatan *craft* desain antarmuka, tipografi, tata letak, dan konsistensi UI/UX modern. |
| **`ui-ux-pro-max` Suite** *(7 skills)* | `ui-ux-pro-max/`, `design/`, `design-system/`, `ui-styling/`, `brand/`, `banner-design/`, `slides/` | Merancang sistem desain, komponen UI, styling Tailwind, branding, banner, dan presentasi produk. |
| **`security-audit`** *(Cloudflare)* | `security-audit/SKILL.md` | Audit keamanan aplikasi menyeluruh (threat modeling, auth, data isolation, dependency scan, diff review) sebelum rilis produksi. |
| **`caveman` Suite** *(22 skills)* | `caveman/`, `investigate-first/`, `lean-build/`, `safe-refactor/`, `surgical-patch/`, `verify-and-stop/`, `caveman-review/`, dll. | Efisiensi token komunikasi & disiplin rekayasa (*investigate-first*, *surgical-patch*, *safe-refactor*, *verify-and-stop*). |
| **`ponytail` Suite** *(7 skills)* | `ponytail/`, `ponytail-audit/`, `ponytail-debt/`, `ponytail-gain/`, `ponytail-review/`, `ponytail-task-to-pr/`, `ponytail-help/` | Audit kualitas kode, pelacakan *technical debt*, code review, dan alur *task-to-PR*. |
| **`deep-skill-finder`** | `deep-skill-finder/SKILL.md` | Menemukan dan mengevaluasi skill eksternal tambahan ketika menghadapi kebutuhan domain baru. |

---

## 4. Perintah Verifikasi Wajib (Definition of Done)

Sebelum menyatakan fitur selesai, seluruh perintah berikut wajib lulus 100%:

```bash
# 1. Generate ulang TypeScript DTO & Wayfinder Routes agar sinkron dengan React
php artisan typescript:transform
php artisan wayfinder:generate

# 2. Migrasi Dual-Role, Pest Test Suite (termasuk RLS & Concurrency), Static Analysis & Pint
php artisan migrate --database=pgsql_owner
php artisan test
./vendor/bin/phpstan analyse
./vendor/bin/pint --test

# 3. TypeScript Strict Check, ESLint & Vite Production Build
npm run typecheck
npm run lint
npm run build
```

<!-- ai-knowledge:begin -->
## Context Routing (MANDATORY) — Project `bakadai`

1. Call `route_context(task, project="bakadai", hints?)` FIRST before reading or searching multiple files.
2. Follow the returned `read` list via `read_range` (pass `plan_id`); do NOT open paths listed in `skip`.
3. If context is insufficient, call `escalate_context(plan_id, reason)` instead of scanning the whole repository.
4. Only search the web when `web.needed` is `true`; check `web.cache_hits` first.
5. When `needs_confirmation` is `true` (L4 repo-wide / migration / audit), ask the user before proceeding.

### Project Commands
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Build: `npm run build`
<!-- ai-knowledge:end -->
