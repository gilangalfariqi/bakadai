# 👗 Fashion OS (FOS) — Complete Product, Architecture & AI Agent Blueprint (v2.1 Latest Stable)

Folder ini berisi paket perencanaan produksi lengkap (**Starter Blueprint Kit**) untuk membangun **Fashion OS (FOS)** — platform **Smart Fashion Store Operations, Tracking Barang Masuk/Keluar, Analisis Produk Laku vs Deadstock, Pembukuan Toko End-to-End, Kasir POS PWA, Manufaktur Garmen CMT, & Fashion AI** dengan arsitektur **Modern Monolith Hemat Biaya & Berperforma Tinggi**.

### 🏆 Stack Utama Terpilih (Latest Stable)
- **Backend & Runtime**: **PHP 8.4** + **Laravel (Latest Stable 12/13)** di atas **Laravel Octane + FrankenPHP (Go/Caddy Engine)**
- **Frontend SPA & PWA**: **Inertia.js v2** + **React 19** + **TypeScript 5.8** + **Vite 6** + **Tailwind CSS v4 (`shadcn/ui`)**
- **Type-Safety & Feature Flags**: **Spatie Laravel Data v4 (`#[TypeScript]`)** + **Laravel Wayfinder** + **Laravel Pennant**
- **Database, Storage & Hosting**: **PostgreSQL 17 (UUIDv7 + Dual-Role Forced RLS)** + **Redis 7.4/Valkey** + **Cloudflare WAF & R2 (0 Egress)** + **Coolify VPS** + **Self-Hosted n8n**

---

## 📦 Daftar Isi Paket Blueprint

| File / Direktori | Fungsi Utama |
| :--- | :--- |
| **[`PRD.md`](./PRD.md)** | **Product Requirements Document (v2.2 Dual-Segment)**: Melayani **Seller Marketplace** (Import Shopee/TikTok, Settlement Admin/Affiliate, Iklan Ads, Resi COD) **DAN Pedagang Toko Fisik / Grosir Pasar (Gaya Tanah Abang)** (Jual Seri/Lusin/Kodi, Kasir Nego *Floor Price*, Buku Kasbon/Tempo, Label Karung Kargo `Koli 1/3`, & Runner Kios-Gudang), ditambah Kode Barang, In/Out Stok, Analisis `ABC × FSN`, & Pembukuan End-to-End. |
| **[`TECH_STACK_AND_WORKFLOW.md`](./TECH_STACK_AND_WORKFLOW.md)** | **Masterplan Tech Stack, Library & Workflow**: Daftar lengkap package Composer & NPM versi stabil terbaru, arsitektur hosting **Coolify + FrankenPHP + Cloudflare R2**, serta diagram alur Onboarding, In/Out Stok, dan Auto-Bookkeeping. |
| **[`ARCHITECTURE_AND_SCHEMA.md`](./ARCHITECTURE_AND_SCHEMA.md)** | **Arsitektur Monolit FrankenPHP + Inertia v2 & Skema UUIDv7**: Struktur folder unified repo, skema PostgreSQL 17 RLS bebas *deadlock*, tabel grosir pasar (Seri/Kodi, Kasbon, Kargo, Runner), resi retur COD, peta rute Inertia, & 9-Role RBAC. |
| **[`AGENTS.md`](./AGENTS.md)** | **Konstitusi AI Coding Agent**: Lima hukum arsitektur wajib (termasuk pencegahan *memory/tenant leak* di worker Octane, imutabilitas Kartu Stok/Jurnal, & `BIGINT` Rupiah) untuk **Antigravity, Claude Code (`CLAUDE.md`), dan Cursor**. |
| **[`.agents/skills/`](./.agents/skills/)** | **49 Modul `SKILL.md` Siap Pakai** (**9 Skill Domain Fashion OS**: `tenant-rls-migration`, `octane-security-and-deploy`, `fashion-sku-matrix`, `seller-inventory-intelligence`, `seller-end-to-end-bookkeeping`, `wholesale-pasar-pos`, `garment-cmt-production`, `fashion-ai-copilot`, `fashion-geo-visibility` + **40 Skill Eksternal UI/UX, Security & Workflow**: `antislop-design`, `impeccable`, `ui-ux-pro-max` suite, `security-audit`, `caveman` suite, `ponytail` suite, & `deep-skill-finder`). |
| **[`ROADMAP_TASKS.md`](./ROADMAP_TASKS.md)** | **3-Wave Release Roadmap**: Urutan pembangunan realistis bertahap — **Wave 1 (MVP v1.0 Minggu 1–5)** fokus operasional harian seller, pembukuan, & deploy Coolify; **Wave 2 (v1.5 Minggu 6–8)** POS Offline PWA & Grosir Pasar Tanah Abang; **Wave 3 (v2.0 Post-PMF)** Manufaktur CMT, AI Copilot, & Fashion GEO. |

---

## 🚀 Cara Memulai Project Baru (`w:\bakadai` atau `w:\FashionOS`)

Pastikan `AGENTS.md` juga disalin sebagai `CLAUDE.md` jika menggunakan Claude Code:

```powershell
Copy-Item -Path .\AGENTS.md -Destination .\CLAUDE.md -Force
```

Buka folder project ini sebagai workspace di **Antigravity IDE**, lalu jalankan perintah `/plan` dengan prompt:
> *"Baca PRD.md, AGENTS.md, ARCHITECTURE_AND_SCHEMA.md, dan ROADMAP_TASKS.md. Mari kita inisialisasi project Fashion OS mulai dari Wave 1 — Phase 0 (Laravel + Octane FrankenPHP + Inertia v2 + React 19 + PostgreSQL 17 RLS)."*
