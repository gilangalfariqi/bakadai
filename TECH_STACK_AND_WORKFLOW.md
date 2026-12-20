# 🛠️ Perencanaan Tech Stack, Framework, Library, Tools & Workflow (Latest Stable Edition)
## **Fashion OS (FOS) — High-Performance Modern Monolith Masterplan**

Dokumen ini menetapkan arsitektur terpilih: **Modern Monolith Berperforma Tinggi (`Laravel + Octane FrankenPHP` + `Inertia.js v2 + React 19` + `PostgreSQL 17 RLS`)** yang di-deploy secara efisien di atas **Cloud VPS (Coolify) + Cloudflare WAF & R2**. Seluruh komponen menggunakan **versi stabil terbaru (Latest Stable)** untuk performa maksimal, keamanan memori, *end-to-end type safety*, dan biaya operasional paling efisien.

---

## 1. Stack Inti & Infrastruktur Terpilih (Latest Stable Versions)

| Layer | Teknologi Terpilih | Target Versi Stabil Terbaru | Alasan Teknis & Bisnis Utama |
| :--- | :--- | :--- | :--- |
| **Language Runtime** | **PHP** & **Node.js** (Build Toolchain) | **PHP `8.4.x`** (min `8.3+`) & **Node `22 LTS`** | PHP 8.4 membawa *Property Hooks*, JIT generasi baru, dan penghematan memori signifikan untuk komputasi matriks stok & pembukuan. |
| **App Server (Go Engine)** | **Laravel Octane + FrankenPHP** | **FrankenPHP `1.4+`** / **Octane `2.x`** | Server aplikasi PHP modern **berbasis bahasa Go (Caddy)**: *worker* tetap hangat di RAM (*4x–8x RPS lebih tinggi*), dukungan native HTTP/3, Early Hints, & SSL otomatis tanpa Nginx/PHP-FPM terpisah. |
| **Backend Framework** | **Laravel Framework** | **Laravel `12.x` / `13.x` (Latest Stable)** | Pondasi transaksi ERP paling matang: Queues, Policies RBAC, Scoped DI Container, Scheduled Jobs, UUIDv7 native, & ekosistem pengujian terbaik. |
| **Full-Stack SPA Bridge** | **Inertia.js** | **Inertia.js `v2.x`** | Menghubungkan Controller Laravel langsung ke komponen React sebagai SPA mulus tanpa biaya bangun/rawat REST API ganda. Mendukung *Deferred Props*, *Prefetching*, & *Polling*. |
| **Frontend UI & PWA** | **React + TypeScript + Vite** | **React `19.x`** + **TS `5.8+`** + **Vite `6.x`** | Reaktivitas tinggi untuk **Kasir POS**, **Grid Matriks `Warna × Size`**, dan **PWA Offline-Tolerant** saat sinyal gudang/bazaar lemah. |
| **Database Utama** | **PostgreSQL** | **PostgreSQL `17.x`** | Native **Forced Row-Level Security (RLS)** dual-role (`fos_owner` / `fos_app`), indeks B-Tree optimal dengan **UUIDv7**, `JSONB`, & trigger *append-only* Kartu Stok/Jurnal. |
| **Cache, Lock & Queue** | **Redis** (atau **Valkey**) | **Redis `7.4+`** / **Valkey `8.x`** | *Atomic distributed locks* anti-*overselling*, *idempotency cache*, session cepat, & antrean *background worker*. |
| **Edge Security & Storage** | **Cloudflare WAF/CDN + Cloudflare R2** | **S3-Compatible API v3** | Anti-DDoS & WAF gratis, serta penyimpanan foto katalog resolusi tinggi & backup DB terenkripsi dengan **biaya bandwidth download (egress) Rp 0**. |
| **Self-Hosted Deployment** | **Coolify + Docker Compose** | **Coolify `v4.x` (Latest)** | PaaS *open-source* di Cloud VPS Linux NVMe (**min. 8GB RAM untuk produksi full-stack**; 4GB hanya untuk staging tanpa n8n): `git push` otomatis *zero-downtime deploy*, auto-SSL, healthcheck, & monitoring kontainer. |
| **AI & Workflow Engine** | **Google Gemini API + Self-Hosted n8n** | **Gemini `2.5 Flash`** + **n8n `1.x Latest`** | Multimodal Vision super hemat untuk OCR nota/surat jalan kain + n8n mandiri di Docker untuk laporan malam WhatsApp Owner & *stockout alert*. |

---

## 2. Daftar Library Terbaik & Terbaru (Frontend & Backend)

### A. Backend Packages (`composer.json` — PHP 8.4 + Laravel Latest Stable)

| Kategori | Package Composer (Latest Stable) | Fungsi Spesifik di Fashion OS |
| :--- | :--- | :--- |
| **High-Speed Runtime** | **`laravel/octane`** | Menjalankan aplikasi di atas worker Go **FrankenPHP** dengan *memory leak protection* dan *state resetting* otomatis. |
| **SPA & Type-Safe Bridge** | **`inertiajs/inertia-laravel` (`^2.0`)**<br/>**`spatie/laravel-data` (`^4.x`)**<br/>**`spatie/laravel-typescript-transformer`**<br/>**`laravel/wayfinder`** | Mengirim DTO tervalidasi dari PHP ke React dan **otomatis men-generate tipe TypeScript (`.d.ts`) serta fungsi route type-safe** sehingga FE & BE tidak pernah beda struktur data! |
| **Auth, PIN & 2FA** | **`laravel/fortify`** + **`laravel/sanctum`** | Autentikasi sesi SPA Inertia, 2FA TOTP untuk Owner/Finance, serta token API khusus untuk webhook **n8n** & ekspansi mobile masa depan. |
| **Multi-Tenant RBAC** | **`spatie/laravel-permission` (`^6.x`/`Latest`)** | Mode *Teams/Organization* untuk 9 jabatan toko fashion (`owner` s/d `warehouse_qc` & `sales_pos`). |
| **Feature Flags per Tipe Toko** | **`laravel/pennant`** | Menyembunyikan modul berat (*Pabrik Kain Roll & Makloon CMT*) bagi toko bertipe *Reseller/Beli Jadi* agar tampilan UI tetap super simpel, dan mengaktifkannya 1-klik bagi brand yang produksi sendiri! |
| **Presisi Uang & Satuan Kain** | **`brick/money`** + **`brick/math`** | Mencegah *floating-point bug* pada perhitungan HPP *Moving Average*, potongan persen komisi marketplace, pajak 0,5%, dan konversi `Roll/Yard/Kg`. |
| **Media, WebP & S3/R2** | **`spatie/laravel-medialibrary` (`^11.x`)**<br/>**`intervention/image` (`^3.x`)**<br/>**`league/flysystem-aws-s3-v3`** | Upload foto baju & bukti video/foto retur COD ke **Cloudflare R2**, kompresi otomatis ke **WebP/AVIF** agar hemat kuota & cepat dibuka di HP. |
| **Excel, Barcode & PDF** | **`spatie/simple-excel`** (`openspout/openspout`)<br/>**`picqer/php-barcode-generator` (`^3.x`)**<br/>**`barryvdh/laravel-dompdf`** (atau **Gotenberg**) | Import/export streaming hemat RAM di worker FrankenPHP untuk template Excel **Shopee / TikTok Shop** (kompatibel PHP 8.4), cetak stiker *Hangtag Thermal*, Surat Jalan Konveksi, dan Laporan Keuangan PDF ringan tanpa membebani RAM seperti Chromium headless. |
| **Queue, Monitoring & Backup** | **`laravel/horizon`** + **`laravel/pulse`**<br/>**`spatie/laravel-backup` (`^9.x`)** | Pantau antrean job & query lambat secara visual di `/pulse`, serta backup terenkripsi PostgreSQL otomatis tiap jam 02:00 WIB ke bucket privat R2. |
| **GEO Crawler & QA Suite** | **`symfony/dom-crawler`**<br/>**`pestphp/pest` (`^3.x`/`^4.x`)**<br/>**`larastan/larastan` (`^3.x`)** + **`laravel/pint`** | Crawler audit Schema.org `ProductGroup`, pengujian otomatis isolasi RLS & konkurensi stok anti-minus, static analysis level 8, & PSR-12 formatter. |

### B. Frontend Packages (`package.json` — React 19 + TypeScript 5.8 + Vite 6)

| Kategori | Package NPM (Latest Stable) | Fungsi Spesifik di Fashion OS |
| :--- | :--- | :--- |
| **UI System & Styling** | **`tailwindcss` (`^4.x`)** + **`shadcn/ui` (Radix)** + **`lucide-react`** | Komponen modern, bersih, aksesibel, mendukung *Dark/Light Mode*, serta *Command Palette* (`cmdk` — tekan `Ctrl+K` langsung cari kode barang `#04SL`). |
| **Matrix Spreadsheet Grid** | **`@tanstack/react-table` (`^8.x`)** + **`@tanstack/react-virtual`** | Tabel matriks **`Warna × Ukuran`** dan Kartu Stok puluhan ribu baris yang tetap *60 FPS smooth* berkat *row virtualization*. |
| **Forms & Client Validation** | **`react-hook-form` (`^7.x`)** + **`zod` (`^3.24+`)** | Validasi instan pada form *Quick Bookkeeping*, Simulator Harga Anti-Boncos, dan input SPK Konveksi. |
| **Dual Barcode/QR & Thermal BT** | **`bwip-js`** + **`qrcode`** + **`html5-qrcode`** (atau `BarcodeDetector` WASM polyfill) | Render stiker Barcode `Code-128/EAN-13` tajam + **Scan Kamera HP cepat (iOS/Android)** + dukungan cetak struk/hangtag **ESC/POS via WebBluetooth / RawBT Android Intent** untuk printer thermal pasar 58/80mm. |
| **PWA & Bazaar Offline Queue** | **`vite-plugin-pwa`** + **`idb-keyval`** + **`zustand` (`^5.x`)** | Membuat web bisa di-install layaknya aplikasi HP/Tablet dan menjaga antrean keranjang Kasir POS tetap aman saat sinyal bazaar/gudang putus sesaat. |
| **Native Excel & Charts** | **`exceljs` (`^4.4+`)** + **`recharts` (`^2.15+`)** | Ekspor buku kerja `.xlsx` asli bergaya korporat (Kartu Stok, Laba Rugi, Analisis Deadstock) serta visualisasi grafik *ABC × FSN* & Arus Kas. |
| **Kanban & Image Crop** | **`@dnd-kit/core`** + **`react-dropzone`** + **`react-easy-crop`** | Kanban papan produksi CMT dan pemotongan foto produk otomatis rasio fashion `3:4` beserta *color swatch*. |

---

## 3. Arsitektur Deployment Hemat Biaya & Aman (Coolify + FrankenPHP + Cloudflare)

```mermaid
flowchart LR
    User["📱 HP Seller / 💻 Kasir POS<br/>(Installable PWA)"] --> CF["☁️ Cloudflare Free<br/>(WAF • Anti-DDoS • SSL • CDN)"]
    CF --> Coolify["🖥️ Single Cloud VPS (Min. 8GB RAM NVMe)<br/>Managed by Coolify (Zero-Downtime)"]

    subgraph Coolify["Coolify Docker Network (Private Internal Ports)"]
        Franken["🚀 FrankenPHP (Go + Caddy)<br/>Laravel + Octane + Inertia React SSR"]
        Worker["⚙️ Horizon Worker & Scheduler<br/>(Import Excel • Jurnal • Backup)"]
        PG[("🐘 PostgreSQL 17<br/>Dual-Role Forced RLS + UUIDv7")]
        Redis[("⚡ Redis 7.4 / Valkey<br/>Locks, Cache & Queues")]
        N8N["🤖 n8n Automation<br/>(WA Digest 21:00 & Restock Alert)"]
    end

    Franken & Worker --> PG & Redis
    N8N --> Franken
    Franken & Worker --> R2[("📦 Cloudflare R2 (S3)<br/>Foto Katalog WebP (0 Egress)<br/>+ Encrypted Nightly DB Backup")]
```

---

## 4. Tiga Alur Kerja Inti (Core Operational & Financial Workflows)

### A. Alur Onboarding Kilat Seller (< 5 Menit Langsung Jalan)
1. **Pilih Profil Toko (3 Feature Flag Modular `Laravel Pennant`)**:
   * ☑️ `marketplace-mode` — Import Excel fleksibel Shopee/TikTok (multi-akun toko), Rekonsiliasi Admin/Affiliate, Iklan Ads, & Brankas Resi COD.
   * ☑️ `wholesale-pasar-mode` — Satuan Seri/Lusin/Kodi, Kasir Nego *Floor Price*, Buku Kasbon/Tempo, Label Kargo Koli, & Runner Kios-Gudang.
   * ☑️ `garment-manufacturing` — Gulungan Kain (*Fabric Roll*), BOM, SPK Konveksi/CMT, & Upah Borongan.
2. **Import Katalog 1-Klik (Flexible Column Mapping)**: Upload file Excel export produk dari **Shopee / TikTok Shop** dengan pemetaan kolom yang dapat disesuaikan (antisipasi perubahan template platform) → Sistem otomatis memetakan Artikel, Warna, Ukuran, membuat **Kode Barang + Short Code (`#04SL`) + Barcode**, dan mengisi stok awal.

### B. Alur Tracking Barang Masuk/Keluar, Resi Retur COD & Inteligensi Stok
1. **Barang Masuk & Keluar**: Scan via USB Scanner atau Kamera HP → pilih satu dari **15 kategori mutasi** (termasuk *Endorse Influencer*, *Sample Live*, atau *Retur COD RTS* dengan unggah bukti foto/video unboxing ke R2) → `StockLedger` memperbarui `inventory_balances`, mencatat Kartu Stok `balance_after`, dan menghitung ulang **HPP Moving Average** secara atomik.
2. **Radar Laku vs Tidak Laku**: Sistem mengelompokkan seluruh SKU ke matriks **`ABC × FSN`**, menghitung *Countdown Hari Habis*, mendeteksi **Size Pincang (*Broken Size*)**, menampilkan nominal **Uang Modal Membeku di Deadstock**, dan memisahkan indikator **"Dana Modal Wajib Restock (Sinking Fund)"** dari laba bebas pakai.

### C. Alur Pembukuan End-to-End Otomatis (Tanpa Pusing Debit/Kredit)
1. **Input Bahasa Seller**: Penjualan POS/Online, upload/input pencairan (*Settlement*) Marketplace (otomatis memotong Biaya Admin Platform + Komisi Affiliate + Voucher), catat Biaya Iklan harian, Biaya Packing, Gaji/Borongan, atau Prive Owner.
2. **Output Akuntan Real-Time**: Mesin `AutomatedJournalService` menyusun Jurnal Umum *Double-Entry* seimbang → menyajikan **Laba Bersih Asli**, **Arus Kas**, **Neraca**, pengingat **Hutang/Piutang**, **Tutup Kasir Shift**, hingga **Rekap Pajak UMKM 0,5% (PP 55)** dan **Laporan Malam jam 21:00 ke WhatsApp Owner**.
