# Panduan Deploy Fashion OS (`bakadai`) dengan Cloudflare

Karena **Fashion OS** berbasis **Laravel 12 (PHP 8.4) + PostgreSQL**, aplikasi ini tidak dapat dijalankan langsung di Cloudflare Pages (yang hanya mendukung static/JS). Ada **2 opsi terbaik** untuk menggunakan Cloudflare:

---

## Opsi 1 (Direkomendasikan & Paling Hemat — Mulai $0/bulan)
### Cloudflare (DNS + CDN + WAF + SSL) di depan Render / VPS

Aplikasi Laravel berjalan di Render (`render.yaml`) atau VPS, lalu domain kamu diarahkan lewat **Cloudflare Proxy (Orange Cloud)** agar mendapat:
- Proteksi DDoS & WAF gratis
- SSL/TLS Full (Strict)
- CDN edge caching untuk aset Vite (`/build/*`)

### Langkah Konfigurasi:
1. Tambahkan custom domain di Render Web Service (`fashion-os-web` → Settings → Custom Domains).
2. Di **Cloudflare Dashboard → DNS**, buat record `CNAME` menuju `fashion-os-web.onrender.com` dengan status **Proxied (Orange Cloud)**.
3. Di **Cloudflare → SSL/TLS → Overview**, pilih mode **Full (Strict)**.
4. Di **Cloudflare → Caching → Cache Rules**, buat rule untuk mempercepat aset statis:
   - Match: `URI Path starts with /build/`
   - Action: `Eligible for cache` (Edge TTL: 1 month)
5. Di Render Environment Variables, update `APP_URL=https://domainkamu.com`.
   - Aplikasi ini sudah mengaktifkan `trustProxies(at: '*')` di `bootstrap/app.php` dan `URL::forceScheme('https')` di `AppServiceProvider.php`, sehingga kompatibel langsung di balik Cloudflare Proxy.

*(Alternatif untuk VPS lokal/murah tanpa buka port publik: gunakan **Cloudflare Tunnel / `cloudflared`** yang diarahkan ke `http://localhost:8080`.)*

---

## Opsi 2 (Full Infrastruktur Cloudflare — Workers Paid Plan $5/bulan)
### Cloudflare Containers (`wrangler.jsonc`) + Neon PostgreSQL

Menjalankan container `Dockerfile` Laravel FrankenPHP langsung di **Cloudflare Containers**, dengan database PostgreSQL eksternal (misal **Neon.tech** Free Tier atau **Supabase**).

### Langkah Deploy:
1. Pastikan akun Cloudflare sudah mengaktifkan **Workers Paid Plan** (wajib untuk Cloudflare Containers) dan Docker Desktop berjalan lokal.
2. Install dependency Wrangler & Containers:
   ```bash
   npm install -D wrangler @cloudflare/containers
   ```
3. Login ke Cloudflare:
   ```bash
   npx wrangler login
   ```
4. Set secret environment variables (jangan simpan di `wrangler.jsonc`):
   ```bash
   npx wrangler secret put APP_KEY
   npx wrangler secret put APP_URL
   npx wrangler secret put DATABASE_URL
   ```
   - `APP_KEY`: hasil dari `php artisan key:generate --show` (`base64:...`)
   - `DATABASE_URL`: connection string PostgreSQL dari Neon / Supabase (`postgresql://...`)
   - `APP_URL`: URL Workers / custom domain (misal `https://fashion-os-bakadai.<subdomain>.workers.dev`)
5. Deploy container ke Cloudflare:
   ```bash
   npx wrangler deploy
   ```
