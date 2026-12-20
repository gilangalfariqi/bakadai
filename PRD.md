# 📋 Product Requirements Document (PRD)
## **Fashion OS (FOS) — Smart Fashion Store Operations, In/Out Stock Intelligence, End-to-End Seller Bookkeeping, Garment ERP & AI Platform**

- **Versi Dokumen**: `2.2.0` *(Dual-Segment: Marketplace Seller + Toko Fisik & Grosir Pasar Tanah Abang Edition)*
- **Status**: Ready for Engineering & Agentic Execution
- **Target Industri (2 Segmen Utama — Dapat Berjalan Sendiri Maupun Gabungan)**:
  1. **Seller Online & Marketplace**: Shopee, TikTok Shop, Tokopedia, Lazada, Live Streaming, & Social Commerce (IG/WA).
  2. **Pedagang Toko Fisik & Grosir Pasar (Non-Marketplace)**: Pedagang grosir & eceran di sentra tekstil/fashion seperti **Pasar Tanah Abang, ITC Mangga Dua, Pasar Baru Bandung, PGS Surabaya, Pasar Klewer Solo**, butik mandiri, hingga jaringan multi-kios & konveksi CMT.
- **Filosofi Utama**: **"Satu Sistem Adaptif: Semudah Nota Pasar di Tanah Abang, Seakurat Rekonsiliasi Marketplace, & Sekuat Pembukuan Akuntansi Korporat."**

---

## 1. Masalah Utama Seller Fashion yang Diselesaikan

Banyak seller dan pemilik brand fashion mengalami kebocoran uang dan kekacauan stok karena 5 masalah klasik berikut:
1. ** Kode Barang Berantakan & Salah Kirim Ukuran/Warna**: Satu model baju punya 5 warna × 5 ukuran = 25 varian. Tanpa sistem kode barang & barcode yang rapi, admin gudang sering salah ambil barang dan stok fisik tidak pernah cocok dengan catatan.
2. **Barang Masuk & Keluar Bocor Tanpa Jejak**: Barang keluar bukan cuma karena laku terjual — tapi juga diambil untuk **foto katalog, sample konten Live, kirim Endorse ke Influencer, tukar size pelanggan, atau barang cacat/reject**. Tanpa tracking masuk-keluar per alasan, ratusan pcs baju "hilang misterius" setiap bulan.
3. **Modal Mati di Stok Mengendap (*Deadstock*) & "Size Pincang" (*Broken Size*)**: Seller merasa omsetnya besar, padahal uang tunainya habis tertimbun di gudang dalam bentuk warna yang kurang diminati atau sisa ukuran ekstrem (`XS` dan `XXL`) sementara ukuran paling laris (`M` dan `L`) justru kosong dan kehilangan pembeli.
4. **Ilusi Omset Kotor vs Boncos Biaya Admin Marketplace & Iklan**: Banyak seller bangga omset ratusan juta di Shopee/TikTok Shop, tapi saat akhir bulan saldo rekening tipis karena tidak menghitung **HPP per baju + Potongan Admin Platform (8–15%) + Komisi Affiliator + Biaya Packing + Budget Iklan (Ads) + Retur COD gagal kirim**.
5. **Alergi Akuntansi yang Rumit**: Seller butuh pembukuan *end-to-end* (tahu untung bersih asli hari ini, sisa kas di bank vs dana mengendap di marketplace, hutang ke konveksi/supplier, piutang reseller, hingga pajak UMKM 0,5%) **tanpa harus pusing menghafal istilah Debit dan Kredit**.

---

## 2. Transformasi Domain (Mapping dari Business OS → Fashion OS)

| Modul Dasar | Transformasi di **Fashion OS (Seller & Brand Fashion)** | Manfaat Langsung untuk Seller |
| :--- | :--- | :--- |
| **Kode & Katalog** | **Smart Item Code Generator, 3D Matrix (`Model × Warna × Size`) & Barcode** | Buat 1 artikel langsung jadi puluhan kode barang rapi + stiker barcode siap scan pakai scanner USB atau **Kamera HP**. |
| **Stok & Mutasi** | **Real-Time Track Barang Masuk/Keluar, Sisa Stok & *Broken-Size Alert*** | Pantau setiap pcs baju yang masuk/keluar (termasuk *Endorse/Sample/Retur*), nilai rupiah sisa stok, & peringatan ukuran pincang. |
| **Analisis Produk** | **Best-Seller vs Deadstock Intelligence (Analisis ABC & Fast/Slow/Non-Moving)** | Tahu persis produk/warna/size paling laris untuk segera *restock*, dan produk tidak laku beserta rekomendasi *bundling/cuci gudang*. |
| **Produksi / SPK** | **Manajemen PO Supplier Jadi & SPK Konveksi/Makloon (CMT + Kain Roll)** | Fleksibel untuk seller yang **beli barang jadi** ke pabrik maupun brand yang **produksi sendiri** dari gulungan kain sampai QC. |
| **Penjualan** | **Kasir Toko (POS), Pesanan Online/Marketplace, Pre-Order (PO) & Grosir** | Catat penjualan multi-kanal, pantau antrean PO & DP pelanggan, proses tukar size 1-klik, dan cetak label pengiriman. |
| **Pembukuan** | **Pembukuan End-to-End Otomatis (*Auto-Pilot Bookkeeping*) & Rekonsiliasi** | Input transaksi bahasa sehari-hari → otomatis jadi Jurnal, Buku Besar, HPP, Rekonsiliasi Cair Dana Marketplace, Laba Rugi, Arus Kas & Neraca. |
| **AI & Otomasi** | **AI Nota/Surat Jalan OCR, Simulator Diskon Anti-Boncos & Laporan Malam WA** | Foto nota belanja/kain langsung masuk sistem, simulasi promo agar tidak rugi di bawah HPP, & rekap untung bersih harian ke WA Owner. |
| **GEO Visibility** | **Fashion AI Shopping Visibility (`ProductGroup` Schema & Fit Review AI)** | Membuat produk toko mudah direkomendasikan ChatGPT Shopping, Gemini, & Google AI, plus analisis ulasan kekecilan/kebesaran. |

---

## 3. Target Pengguna & Persona (User Personas)

1. **Store / Brand Owner (`owner`)**: Ingin melihat **Untung Bersih Real-Time**, total uang tunai + nilai aset stok sisa, peringkat barang paling laku vs tidak laku, dan menerima laporan penutupan toko harian di WhatsApp.
2. **Admin Gudang & Packing (`warehouse_qc`)**: Mengurus barang masuk dari supplier/konveksi, scan barang keluar untuk pesanan & endorse, cek fisik *stock opname* pakai HP/suara, dan cetak stiker kode barang.
3. **Admin Toko / Kasir / CS Online (`sales_pos`)**: Melayani pembelian di kasir butik, input pesanan WA/Instagram/Reseller, cek ketersediaan stok ukuran secara cepat, serta mengurus retur & tukar ukuran pelanggan.
4. **Merchandiser / Buyer (`merchandiser`)**: Menentukan kode barang baru, menganalisis kurva ukuran/warna terlaris, merancang promo *bundling* untuk habiskan stok lama, dan memutuskan *repeat order*.
5. **Manajer Produksi / Konveksi (`production_manager`)**: *(Opsional bagi brand yang produksi sendiri)* Mengawasi stok kain *Roll*, BOM, SPK jahit makloon/CMT, susut kain, dan QC Grade A/B.
6. **Admin Keuangan / Pembukuan (`finance`)**: Mencocokkan pencairan dana (*settlement*) marketplace dengan potongan admin, mencatat pengeluaran operasional/iklan, membayar hutang jatuh tempo supplier, penggajian, dan tutup buku bulanan.

---

## 4. Spesifikasi Fitur Fungsional Lengkap (Functional Requirements)

### Pilar A: Sistem Kode Barang Pintar (`Smart Item Coding`), Katalog Matriks & Barcode
* **FR-A.1 Smart Auto-Coding Formula (Kode Barang Terstruktur & Konsisten)**:
  * Seller dapat mengatur template format kode barang otomatis: `[KATEGORI]-[KOLEKSI/TAHUN]-[URUT_ARTIKEL]-[KODE_WARNA]-[SIZE]` (contoh: `KLM-RY27-004-SGE-L` = *Kemeja Linen Pria, Raya 2027, Artikel 004, Sage Green, Size L*).
  * Tersedia juga **Short Lookup Code (4–5 karakter)** (contoh: `#04SL`) agar admin CS/Live Host TikTok bisa mengetik kode super cepat saat live sale berlangsung!
* **FR-A.2 3D Variant Matrix Generator (`Artikel × Warna × Ukuran`)**:
  * Buat 1 artikel induk, centang warna (lengkap dengan bulatan warna Hex & foto per warna) dan skala ukuran (`XS–3XL`, `27–36`, `All Size`, atau ukuran anak `2Y–10Y`) → otomatis men-generate seluruh kode barang anak, HPP awal, dan harga jual bertingkat (*Ecer, Reseller, Grosir Seri, VIP*).
* **FR-A.3 Dual Scanner Support (USB Scanner & Kamera HP), Paket Bundling & Cetak Stiker Label**:
  * Setiap kode barang otomatis punya **Barcode 1D (`Code-128` / `EAN-13`)** dan **QR Code**.
  * Mendukung **SKU Paket Bundling (`product_bundles`)**: gabungkan 2–3 kode barang (misal promo *Hero + Deadstock*) menjadi 1 kode jual di marketplace/POS; saat laku, stok tiap item fisik otomatis terpotong dan HPP terjumlah otomatis.
  * Admin gudang/kasir bisa scan barang masuk & keluar menggunakan alat scanner kasir **ATAU langsung memakai Kamera Smartphone** dari browser web tanpa perlu beli alat khusus di awal.
  * Cetak massal stiker label harga/*hangtag* & struk ke printer thermal (`33x15mm`, `50x30mm`, `58/80mm`) baik via **Desktop CSS `@page`** maupun **ESC/POS WebBluetooth / RawBT Android** untuk HP penjaga toko, serta kertas stiker A4 biasa.

---

### Pilar B: Tracking Barang Masuk, Barang Keluar & Sisa Stok Real-Time
* **FR-B.1 Tracking Barang Masuk (Inbound Stock Tracking) dengan Bukti & Sumber Jelas**:
  Setiap penambahan stok wajib memilih kategori masuk, mencatat jam, nama staf, lokasi gudang/toko, harga modal (HPP), dan foto surat jalan/nota:
  1. `IN_SUPPLIER_PO`: Barang jadi atau bahan baku datang dari pembelian Supplier/Pabrik.
  2. `IN_PRODUCTION_QC`: Barang jadi masuk dari hasil selesai jahit Konveksi/CMT (terpisah **Grade A Mulus** & **Grade B Minor Defect**).
  3. `IN_CUSTOMER_RETURN`: Barang masuk kembali dari retur pelanggan / paket COD gagal kirim (*RTS - Return to Sender*) — masuk ke status *Karantina Cek Fisik* dulu sebelum layak masuk stok jual lagi.
  4. `IN_EXCHANGE_SWAP`: Barang ukuran lama yang dikembalikan pelanggan saat tukar size.
  5. `IN_TRANSFER_BRANCH`: Kiriman stok masuk dari gudang pusat atau cabang toko lain.
  6. `IN_OPNAME_SURPLUS`: Penyesuaian lebih hasil hitung fisik (*Stock Opname*).
* **FR-B.2 Tracking Barang Keluar (Outbound Stock Tracking) Anti-Bocor**:
  Setiap pengurangan stok tercatat detail alasannya sehingga tidak ada lagi stok hilang misterius:
  1. `OUT_SALE_POS`: Terjual langsung di kasir toko fisik/butik/bazaar.
  2. `OUT_SALE_ONLINE`: Terjual lewat Marketplace (Shopee/TikTok/Tokopedia/Lazada) atau Web/WA Order.
  3. `OUT_SALE_WHOLESALE`: Keluar untuk pesanan partai besar Reseller/Agen/Grosir.
  4. `OUT_CONSIGNMENT`: Titip jual ke toko konsinyasi / department store (stok berpindah ke lokasi konsinyasi, belum diakui laku sebelum laporan *settlement*).
  5. `OUT_ENDORSE_SAMPLE`: **Khusus Fashion!** Barang keluar untuk *Endorsement Influencer/KOL, Sample Live Host, atau Photoshoot Katalog* → stok otomatis terpotong dan nilainya otomatis dibukukan sebagai **Beban Marketing/Promosi** (bukan selisih hilang!).
  6. `OUT_EXCHANGE_SWAP`: Barang ukuran pengganti yang dikirim ke pelanggan tukar size.
  7. `OUT_RETURN_TO_VENDOR`: Retur barang cacat kembali ke supplier/konveksi untuk klaim/perbaikan.
  8. `OUT_DAMAGED_REJECT`: Penghapusan stok rusak/bernoda parah/hilang (*write-off* dengan persetujuan Owner).
* **FR-B.3 Dashboard Stok Sisa Real-Time, Valuasi Aset & Peringatan "Size Pincang"**:
  * **Kartu Stok Digital (*Stock Card* per Kode Barang)**: Klik satu kode barang untuk melihat kronologi lengkap layaknya mutasi rekening bank (Tanggal, Masuk, Keluar, Saldo Akhir, Referensi Nota, & Penanggung Jawab).
  * **Tabel Sisa Stok Matriks**: Tampilan visual sisa stok per Artikel dengan kolom `XS | S | M | L | XL | XXL | Total Sisa | Nilai Modal Tertahan (Rp)`.
  * **Peringatan Otomatis 3 Warna**:
    - 🔴 **Low Stock / Habis**: Sisa stok di bawah batas aman (*Reorder Point*).
    - 🟠 **Broken Size Alert (Ukuran Pincang)**: Peringatan cerdas saat ukuran inti (`M` dan `L`) sudah `0`, padahal total stok artikel masih ada `> 10 pcs` di ukuran pinggiran (`XS`/`XXL`) → menyarankan promo *Clearance Ukuran Tertentu*.
    - 🔵 **Overstock**: Sisa stok terlalu menumpuk jauh di atas kecepatan jual bulanan.

---

### Pilar C: Analisis Produk Paling Laku vs Tidak Laku (Merchandising & Inventory Intelligence)
* **FR-C.1 Peringkat Produk Paling Laku (*Best-Seller & Fast-Moving Leaderboard*)**:
  * Filter fleksibel (*Hari Ini, 7 Hari, 30 Hari, Musim Lebaran, per Kanal Toko/Marketplace*).
  * Bisa diurutkan bukan hanya dari **Jumlah Pcs Terjual**, tetapi juga dari **Omset Tertinggi** dan **Penyumbang Laba Bersih Terbesar** (*True Profit Leader* — mencegah seller tertipu produk yang sangat laris tapi marginnya tipis/rugi iklan!).
  * **Estimasi Habis (*Days of Supply*)**: *"Kemeja Linen Sage Size L laku rata-rata 8 pcs/hari, sisa stok 32 pcs → **Akan habis dalam 4 hari! Segera Restock/Jahit Ulang.**"*
* **FR-C.2 Deteksi Produk Tidak Laku & Mengendap (*Slow-Moving & Deadstock Radar*)**:
  * Menampilkan daftar kode barang yang **0 terjual dalam 14 / 30 / 60 / 90+ hari terakhir** (*Days Since Last Sale*).
  * Menampilkan **Total Uang Tunai yang Tertahan (*Frozen Cash in Deadstock*)**: misal *"Ada Rp 42.500.000 modal Anda yang membeku di 18 kode barang tidak laku > 60 hari"*.
* **FR-C.3 Matriks Otomatis ABC × FSN & Analisis Warna/Ukuran**:
  * **Klasifikasi ABC (Kontribusi Uang)**: Kelas **A** (penyumbang 80% profit utama — wajib dijaga jangan pernah kosong!), Kelas **B** (15% profit), Kelas **C** (5% profit).
  * **Klasifikasi FSN (Kecepatan Gerak)**: **F** (*Fast-Moving*), **S** (*Slow-Moving*), **N** (*Non-Moving / Deadstock*).
  * **Size & Color Heatmap**: Analisis rasio nyata toko Anda (misal: *"Di toko Anda, warna Earth Tone menyumbang 64% penjualan dan rasio ukuran nyata pembeli adalah S:15%, M:38%, L:32%, XL:15% — gunakan rasio ini untuk produksi berikutnya agar tidak menyisakan deadstock"*).
  * **Sell-Through Rate (%) per Koleksi**: Persentase `Stok Terjual / Stok Masuk Awal` dalam 30 hari pertama rilis.
* **FR-C.4 Rekomendasi Aksi Pintar (*1-Click Actionable Insights*)**:
  * Untuk produk **Kelas A + Fast-Moving**: Tombol 1-klik **"Buat PO Restock / SPK Jahit Ulang"** sesuai saran kuantitas optimal.
  * Untuk produk **Slow-Moving / Size Pincang / Deadstock**: Rekomendasi otomatis paket **Bundling** (pasangkan 1 baju *Best-Seller* + 1 baju *Slow-Moving*), rekomendasi persentase diskon *Cuci Gudang / Flash Sale* yang masih aman menyelamatkan modal HPP, serta blast katalog promo ke pelanggan VIP via WhatsApp (**n8n**).

---

### Pilar D: Pembukuan Toko End-to-End (Ramah Seller Awam s/d Standar Akuntansi Lengkap)
* **FR-D.1 Dua Mode Tampilan: "Mode Mudah Seller" & "Mode Akuntan Profesional"**:
  * **Mode Mudah Seller (Default)**: Tanpa istilah Debit/Kredit! Seller cukup klik tombol sederhana: **"Uang Masuk"**, **"Beli Stok / Bayar Konveksi"**, **"Catat Pengeluaran Toko (Iklan/Packing/Gaji/Sewa)"**, atau **"Pindah Saldo Antar Bank/Dompet"**.
  * **Mode Akuntan**: Setiap aksi di Mode Mudah secara otomatis membentuk **Jurnal Umum Double-Entry**, **Buku Besar (*General Ledger*)**, dan **Neraca Saldo (*Trial Balance*)** yang 100% seimbang dan siap diaudit atau diekspor ke akuntan pajak.
* **FR-D.2 Kalkulasi HPP Otomatis (*Moving Average / FIFO COGS*)**:
  * Jika harga beli/produksi batch ke-1 `Rp 80.000` dan batch ke-2 naik jadi `Rp 90.000`, sistem otomatis menghitung HPP rata-rata tertimbang secara presisi setiap kali barang terjual.
* **FR-D.3 Rekonsiliasi Multi-Akun Marketplace, Potongan Admin, Afiliasi & Biaya Iklan**:
  * Mendukung **Multi-Akun Toko (`sales_channels`)** dalam satu organisasi (misal 3 toko Shopee + 2 TikTok Shop) dengan **Pemetaan Kolom Excel Fleksibel** (antisipasi perubahan format export platform) serta **Anti-Double Counting** berbasis nomor pesanan (`platform_order_sn`) / nomor resi antara scan gudang dan file settlement.
  * Mencatat penjualan Marketplace secara utuh: `Harga Jual Produk` dikurangi `Diskon Voucher Penjual`, `Biaya Admin & Layanan Platform`, `Komisi Affiliate/KOL`, dan `Selisih Ongkir` = **`Dana Bersih Cair ke Saldo Dompet/Bank`**.
  * Melacak *Order Belum Cair (Escrow/Pending Settlement)* vs *Order Sudah Cair*, sehingga seller langsung tahu jika ada pesanan marketplace yang belum dibayarkan platform atau hilang saat retur COD!
  * Pencatatan **Budget Iklan Harian (Shopee Ads, TikTok Ads, Meta Ads)** untuk menghitung **Real ROAS** dan **Net Profit Setelah Iklan**.
* **FR-D.4 Manajemen Kas, Multi-Rekening Bank, Hutang (AP), Piutang (AR) & Tutup Buku Bulanan**:
  * Pantau posisi saldo real-time di *Laci Kasir Tunai*, *BCA/Mandiri*, *Saldo Dompet Shopee/TikTok*, dan *E-Wallet*.
  * **Pengingat Jatuh Tempo Hutang & Piutang**: Pengingat kapan harus melunasi tagihan kain/makloon konveksi (AP) dan daftar tagihan Reseller/Grosir/Konsinyasi yang belum bayar (AR) lengkap dengan tombol tagih sopan ke WhatsApp.
  * **Kunci Periode Akuntansi (*Period Lock*)**: Owner/Finance dapat mengunci bulan yang sudah selesai direkonsiliasi agar staf tidak bisa menginput transaksi mundur (*backdated*) yang mengubah laporan Laba-Rugi & Pajak UMKM 0,5% bulan lalu.
* **FR-D.5 Tutup Kasir Harian (*Daily Shift Closing*)**:
  * Rekonsiliasi uang fisik di laci kasir & mutasi QRIS/Transfer setiap pergantian shift atau tutup toko malam hari; mencatat jika ada selisih kas (*cash over/short*).
* **FR-D.6 Paket Laporan Keuangan End-to-End Siap Cetak PDF & Excel (`.xlsx`)**:
  1. **Laporan Laba-Rugi Bersih (*Income Statement*)**: `Penjualan Kotor` − `Retur & Diskon` = `Penjualan Bersih` − `HPP Barang Terjual` = `Laba Kotor` − `(Potongan Admin Marketplace + Komisi Affiliate + Biaya Iklan + Biaya Packing + Sample/Endorse + Gaji + Sewa/Listrik)` = **`LABA BERSIH ASLI`**.
  2. **Laporan Arus Kas (*Cash Flow Statement*)**: Menjawab pertanyaan klasik *"Kenapa di laporan untung Rp 30 juta tapi uang di rekening cuma ada Rp 8 juta?"* (menunjukkan uangnya berubah menjadi tambahan stok di gudang atau masih mengendap belum cair di marketplace!).
  3. **Neraca (*Balance Sheet*)**: Posisi Aset (Kas + Nilai Persediaan Stok Sisa + Piutang), Kewajiban (Hutang Supplier/DP Pelanggan PO), dan Modal Bersih Toko.
  4. **Rekapitulasi Pajak UMKM Otomatis**: Perhitungan otomatis estimasi **PPh Final UMKM 0,5% (PP 55)** per bulan dari peredaran bruto (lengkap dengan indikator batas bebas pajak Rp 500 juta/tahun untuk WP Orang Pribadi) atau rekap PPN 11%.

---

### Pilar E: Fitur "Seller Super-Helper" (Alat Bantu Praktis Pengurus Toko)
* **FR-E.1 Simulator Harga Jual, Promo Diskon & Bundling Anti-Boncos**:
  * Kalkulator interaktif sebelum seller pasang harga di marketplace: masukkan `HPP Baju + Biaya Packing + % Admin Marketplace + % Komisi Affiliate + Target % Iklan + Diskon Coret` → langsung terlihat **Untung Bersih Rupiah & % Margin per Pcs** (muncul alarm merah jika promo ternyata membuat seller rugi!).
* **FR-E.2 Pre-Order (PO) & Waiting List Manager**:
  * Mencatat pesanan PO pelanggan beserta pembayaran DP, merekap total kebutuhan per kode barang/ukuran untuk dipesan ke konveksi, dan otomatis memberi notifikasi WA pelunasan begitu barang masuk gudang.
* **FR-E.3 Smart Packing Slip & Checklist Gudang**:
  * Lembar *Picking List* gudang terurut berdasarkan lokasi rak & kode barang + validasi scan barcode sebelum paket dilakban (salah scan ukuran langsung bunyi *beep* merah!).
* **FR-E.4 Ringkasan Malam Otomatis ke WhatsApp Owner (*Daily CEO Digest via n8n*)**:
  * Setiap pukul 21:00 WIB, sistem mengirim pesan ringkas ke WA Owner: jumlah pcs keluar/masuk hari ini, omset kotor, potongan & pengeluaran, **estimasi laba bersih hari ini**, 3 produk terlaris hari ini, dan daftar kode barang yang stoknya kritis.
* **FR-E.5 Onboarding Kilat < 5 Menit: 3 Profil Usaha Adaptif (`Laravel Pennant`) & Import Excel**:
  * Saat mendaftar, seller cukup mencentang kanal usahanya (boleh pilih 1 atau gabungan semuanya):
    1. ☑️ **Mode Marketplace & Online**: Mengaktifkan *1-Click Import Katalog Shopee/TikTok*, Rekonsiliasi Potongan Admin/Affiliate, Tracker Iklan Ads, & Brankas Resi Retur COD.
    2. ☑️ **Mode Toko Fisik & Grosir Pasar (Gaya Tanah Abang)**: Mengaktifkan jual **Seri / Lusin / Kodi**, Harga Nego + *Floor Price*, **Buku Kasbon/Tempo Langganan**, **Cetak Label Karung Kargo/Koli**, & **Runner Kios-ke-Gudang**.
    3. ☑️ **Mode Produksi Sendiri / Konveksi (CMT)**: Mengaktifkan manajemen Gulungan Kain (*Fabric Roll*), BOM, SPK Jahit, & Upah Borongan.
  * Fitur yang tidak dicentang otomatis disembunyikan agar layar HP/laptop penjaga toko tetap bersih, cepat, dan tidak membingungkan!
* **FR-E.6 Dompet "Dana Wajib Restock" (*Sinking Fund*) vs "Laba Bebas Pakai"**:
  * Mencegah penyakit fatal toko fashion yang kehabisan modal putar: di halaman utama pembukuan, saldo kas/bank otomatis dipisahkan secara visual menjadi **Dana Modal HPP yang Harus Disisihkan untuk Restock Batch Berikutnya** dan **Laba Bersih Bebas Pakai / Aman Ditarik Owner**.
* **FR-E.7 Brankas Scan Resi & Bukti Unboxing Retur COD (*Anti-Fraud Marketplace Claim*)**:
  * Scan barcode nomor resi paket saat keluar dan saat paket retur/COD ditolak (*RTS*) kembali ke gudang, disertai upload foto/video pendek bukti kondisi barang ke Cloudflare R2 agar admin mudah menang klaim banding di marketplace.
* **FR-E.8 Pengaman Kecurangan Karyawan: PIN 6-Digit Owner & Log Aktivitas Bahasa Manusia**:
  * Setiap aksi berisiko tinggi (*Hapus/Void Struk, Diskon Manual > Batas Maksimum, Harga Nego di bawah Floor Price, Ubah HPP, atau Kurangi Stok Fisik*) wajib memasukkan **PIN 6-Digit Owner** dan tercatat otomatis dalam bahasa sehari-hari di *Activity Feed* Owner.
* **FR-E.9 Installable PWA & Kasir Pasar/Bazaar Tahan Sinyal Lemah (dengan Kebijakan Konflik Stok)**:
  * Dapat di-install ke layar utama HP/Tablet/Laptop sebagai **Progressive Web App (PWA)**; saat berada di lorong pasar Tanah Abang atau pameran/bazaar fashion dengan sinyal padat, kasir tetap bisa mencatat nota **Tunai/QRIS Harga Normal** ke antrean lokal browser (`client_uuid` anti-duplikat) dan sinkron otomatis saat internet stabil.
  * Jika saat sinkronisasi stok ternyata sudah habis di cabang/online, transaksi offline yang uangnya sudah diterima kasir **tetap masuk dengan penandaan `STOCK_DISCREPANCY_REVIEW`** untuk dicek Owner/Gudang (tidak ditolak mentah). Khusus **Kasbon Baru** dan **Override Floor Price (PIN Owner)** mewajibkan koneksi online.
* **FR-E.10 Manajemen Paket Langganan SaaS & *Grace Period Read-Only***:
  * Mendukung paket langganan berjenjang (`Starter`, `Pro Seller`, `Wholesale/Brand`) dengan batas kuota jelas (`max_skus`, `max_warehouses`, `max_users`, `monthly_ai_ocr_quota`). Apabila masa langganan habis melewati *grace period*, akun beralih ke mode **Read-Only** (tetap bisa melihat dan mengekspor laporan pembukuan/stok, tidak terkunci total).

---

### Pilar F: Modul Khusus Pedagang Toko Fisik & Grosir Pasar (Gaya Tanah Abang / ITC / Klewer)
*(Dirancang khusus sesuai budaya transaksi nyata pedagang grosir & toko non-marketplace Indonesia)*
* **FR-F.1 Satuan Jual Multi-UOM Grosir (`Pcs`, `Seri`, `Lusin`, `Kodi`, `Bal/Karung`) & Harga Berjenjang**:
  * Satu kode barang mendukung penjualan satuan **Ecer (1 pcs)**, **Seri** (1 paket warna/ukuran lengkap, misal 4–5 pcs), **Lusin (12 pcs)**, **Kodi (20 pcs)**, dan **Bal/Karung** — stok di gudang otomatis terpotong presisi ke satuan dasar (`pcs`) per warna/ukurannya!
  * **Harga Otomatis Turun Sesuai Jumlah (*Tiered Pricing*)**: Beli 1–2 pcs kena Harga Ecer, beli 1 Seri otomatis kena Harga Seri, beli `≥ 1 Kodi` otomatis kena Harga Kodi.
* **FR-F.2 Kasir Nego Harga + Pengaman *Floor Price* (Anti-Jual Rugi Penjaga Toko)**:
  * Pedagang pasar wajib fleksibel menghadapi tawar-menawar pembeli. Penjaga toko dapat menginput harga hasil nego langsung di kasir, tetapi sistem memproteksi dengan **`floor_price_minor` (Batas Harga Bawah)**: jika penjaga toko mengetik harga di bawah batas bawah (atau mendekati HPP modal), sistem langsung memblokir dan meminta **PIN 6-Digit Owner**!
* **FR-F.3 Buku Kasbon / Nota Gantung / Tempo Langganan & Limit Piutang**:
  * Pembeli langganan dari luar kota sering ambil barang partai besar dengan DP atau **Tempo 7 / 14 / 30 hari** dan bayar mencicil bertahap (gabungan tunai + transfer).
  * Setiap pembeli langganan memiliki **Batas Maksimal Kasbon (*Credit Limit*)** & alarm otomatis di kasir saat bon jatuh tempo belum dibayar.
  * **Rekap Nota Gabungan (*Statement of Account*)**: Kirim 1-klik rincian seluruh nota gantung + histori cicilan + sisa tagihan ke WhatsApp langganan.
* **FR-F.4 Pengiriman Kargo Ekspedisi Pasar, Label Karung (`Koli 1/3`) & Biaya Porter**:
  * Cetak **Label Karung / Bal & Surat Jalan Ekspedisi Kargo** (Nama Toko Penerima, Kota Tujuan, Nama Kargo seperti *Indah Cargo / Baraka / Mex / Dakota*, Nomor Koli `1 dari 4`, Total Kodi/Pcs, & No. HP) agar barang tidak tertukar di kargo.
  * Pencatatan praktis ongkos **Kuli Porter / Ojek Antar ke Ekspedisi** (bisa dibebankan ke nota pembeli atau masuk biaya operasional toko).
* **FR-F.5 Multi-Kios & Gudang Runner ("Minta Barang dari Kios Blok A ke Gudang Atas")**:
  * Penjaga kios di lantai display cukup klik *"Minta 2 Seri Gamis Sage ke Gudang"* dari HP → HP staf gudang langsung bunyi notifikasi → staf gudang scan keluar & kirim turun lewat runner → stok pindah dari *Gudang* ke *Kios Display* tanpa ada barang tercecer!
* **FR-F.6 Tukar Seri / Tukar Model Langganan (*Wholesale Swap*) & Katalog WA Harga Khusus Grosir**:
  * Fasilitas tukar seri warna yang kurang laku di kota pembeli dengan model baru tanpa mengacaukan stok dan pembukuan.
  * Tautan **Katalog Digital Privat (Link WA)** yang hanya menampilkan harga Seri/Kodi setelah pembeli memasukkan nomor HP langganan terdaftar (menjaga harga grosir tidak bocor ke pembeli eceran!).

---

### Pilar G: Manufaktur Garmen (CMT/Makloon), Fashion AI Copilot & GEO
*(Melengkapi kebutuhan brand fashion yang bertumbuh ke skala produksi mandiri & visibilitas AI global)*
* **FR-G.1 Garment Production & CMT**: Pelacakan *Fabric Roll* (`Lot/Shade`), resep *Bill of Materials (BOM)*, SPK Makloon (`Cutting` → `Sewing` → `QC Grade A/B/Reject`), perhitungan susut kain, & upah borongan jahit per pcs.
* **FR-G.2 Fashion AI Copilot & Vision**:
  * **AI Nota Belanja & Surat Jalan OCR**: Foto struk belanja perlengkapan toko atau surat jalan kain/pabrik → otomatis masuk ke Barang Masuk atau Pengeluaran Pembukuan!
  * **Voice Stock Opname**: Hitung stok gudang cukup dengan bicara ke mikrofon HP.
  * **QR Digital Garment Passport (`/passport/[code]`)**: QR pada label baju untuk cek keaslian, panduan cuci, & tombol *Repeat Order*.
* **FR-G.3 Fashion GEO**: Audit Schema.org `ProductGroup` (`variesBy: size, color`), pemantauan rekomendasi brand di ChatGPT/Gemini/Perplexity, dan analisis AI atas ulasan pembeli (*Fit Feedback*).

---

## 5. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Multi-Tenant Security (PostgreSQL Forced RLS)**: Isolasi data 100% antar toko/brand dengan dual-role (`fos_owner` / `fos_app`).
2. **Kecepatan Kasir & Gudang**: Respons pencarian kode barang / scan barcode `< 150ms` dan perlindungan transaksi atomik (`SELECT ... FOR UPDATE` + `Idempotency-Key`) agar stok tidak pernah selisih/minus saat *flash sale*.
3. **Immutable Stock Card & Audit Trail**: Setiap mutasi barang masuk/keluar dan jurnal pembukuan tercatat permanen (*append-only*), koreksi hanya lewat jurnal/mutasi penyesuaian berjejak sehingga staf tidak bisa memanipulasi stok atau uang kas diam-diam.
4. **Mobile-First Friendly untuk Seller**: Halaman *Scan Barang Masuk/Keluar*, *Cek Stok Sisa*, *Catat Pengeluaran*, dan *Dashboard Laba Bersih* nyaman diakses langsung dari layar HP pemilik toko.
5. **1-Click Native Excel (`.xlsx`) & PDF Export**: Seluruh tabel Kartu Stok, Barang Masuk/Keluar, Analisis Laku/Tidak Laku, dan Laporan Keuangan dapat diunduh dalam format Excel rapi siap olah maupun PDF resmi.

---

## 6. Metrik Keberhasilan (Product Adoption & Business KPIs)

### A. Metrik Adopsi Awal (MVP / PMF Validation)
* **Time-to-First-SKU (`< 5 Menit`)**: Persentase toko baru yang berhasil mengimpor/membuat artikel pertama + mencetak/scan barcode dalam `< 5 menit` sejak mendaftar.
* **D7 Operational Retention (`>= 45%`)**: Persentase toko yang aktif mencatat transaksi stok masuk/keluar atau penjualan minimal 4 hari dalam minggu pertama.
* **Daily Closing Adoption (`>= 60%`)**: Persentase toko aktif yang rutin menekan tombol *Tutup Kasir Harian* atau membuka laporan Laba Bersih harian.

### B. Metrik Dampak Bisnis untuk Seller
* **Nol Kebocoran Stok**: Selisih antara sisa stok sistem vs fisik gudang turun hingga `< 0.3%` karena seluruh jalur keluar (termasuk *endorse, sample, retur, reject, in-transit*) tercatat.
* **Perputaran Modal Lebih Cepat**: Penurunan nilai modal mati di *Deadstock (> 60 hari)* sebesar `30–45%` berkat deteksi dini *Slow-Moving & Broken Size*.
* **Kejelasan Profit 100% Real-Time**: Waktu tutup buku bulanan turun dari **berhari-hari rekap Excel manual menjadi instan (0 menit / real-time)** dengan akurasi laba bersih setelah potongan marketplace & iklan.
