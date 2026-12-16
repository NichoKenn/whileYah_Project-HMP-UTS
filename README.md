# SIMOBILE - whileYah

Aplikasi Point of Sale (POS) dan manajemen stok toko multi-cabang berbasis Ionic Angular (NgModule), Capacitor, Progressive Web App (PWA), dan REST API PHP/MySQL.

## Daftar Fitur Utama

1. **Struktur Navigasi Tab dan Side Menu:** Tab utama terdiri dari Beranda, Produk, Transaksi, dan Profil, dilengkapi side menu untuk Pengaturan, Tentang, Lokasi Cabang, dan Keluar.
2. **Integrasi REST API dan Penanganan Nested JSON:** Seluruh data autentikasi, produk, stok per cabang, profil pengguna/toko, transaksi, dan lokasi cabang terhubung ke Web Service PHP/MySQL. Endpoint transaksi (transaksi.php, transaksi_detail.php) dan detail produk (produk_detail.php) mengembalikan struktur Nested JSON yang dipetakan dengan interface TypeScript (TransaksiModel, ItemTransaksi, PelangganTransaksi, TokoTransaksi, CabangToko, ProdukCache).
3. **CRUD Produk via API:** Fitur tambah, lihat detail, ubah, dan hapus produk tersimpan permanen ke database MySQL melalui API, dilengkapi indikator loading dan pesan error pada setiap pemanggilan API.
4. **Camera Handling:** Fitur tambah dan edit produk mendukung pengambilan foto langsung dari kamera perangkat menggunakan Capacitor Camera API dan @ionic/pwa-elements, kemudian upload base64 ke server (upload_foto.php), beserta penanganan error ketika izin akses kamera ditolak atau pengambilan foto dibatalkan.
5. **Local Storage Persisten:** Menyimpan sesi login (app_username, app_fullname, app_id_toko), preferensi tema gelap/terang (app_theme), serta isi keranjang belanja yang belum di-checkout per cabang (app_keranjang per id_toko) agar tidak hilang saat aplikasi ditutup maupun sesudah logout.
6. **IndexedDB untuk Mode Offline dan Auto-Sync:** Halaman Produk menyimpan cache produk per cabang ke IndexedDB menggunakan Dexie.js (SimobileDB). Saat koneksi terputus, daftar produk terakhir tetap tampil; ketika koneksi kembali tersedia, data otomatis disinkronkan ulang dengan server.
7. **Konversi ke PWA dan Halaman Fallback Offline:** Dilengkapi manifest.webmanifest (ikon aplikasi dan splash screen), ngsw-config.json, ServiceWorkerModule pada production build, serta halaman fallback sederhana (/offline) saat aplikasi dibuka dalam kondisi offline total (dilengkapi tombol Coba Lagi dan Lihat Produk Offline jika sudah login).
8. **Peta Cabang Toko dengan Leaflet:** Menampilkan 3 lokasi cabang toko dari database pada peta interaktif Leaflet beserta marker lokasi pengguna dan popup info cabang (nama toko, alamat, dan jam operasional).
9. **Keranjang Belanja, Validasi Stok, dan Riwayat Transaksi:** Menghitung subtotal dan total belanja secara dinamis, memvalidasi kecukupan stok cabang pada server saat checkout (new_transaksi.php), memotong stok toko terkait secara otomatis, dan menampilkan riwayat transaksi dalam bentuk accordion.

## Prasyarat

1. Node.js (https://nodejs.org/)
2. Ionic CLI (npm install -g @ionic/cli)
3. Web Server dengan PHP dan MySQL (misalnya hosting ubaya.fun via WinSCP, atau XAMPP/Laragon jika dijalankan secara lokal)

## Konfigurasi dan Cara Menjalankan Backend (PHP + MySQL)

Seluruh file backend dan skema database berada di folder whileYah/src/backend/.

### 1. Setup Database MySQL
1. Buka phpMyAdmin atau MySQL client.
2. Import file skema database: whileYah/src/backend/hybrid_160424032.sql. File tersebut membuat database hybrid_160424032 beserta 6 tabel: toko, pengguna, produk, transaksi, detail_transaksi, dan detail_produk.
3. Kredensial koneksi database default yang terkonfigurasi di seluruh file PHP pada whileYah/src/backend/:
   - Host: localhost
   - Database: hybrid_160424032
   - Username DB: hybrid_160424032
   - Password DB: ubaya
   *(Jika menjalankan backend di server lokal seperti XAMPP, sesuaikan parameter mysqli pada setiap file PHP serta variabel baseUrl pada service frontend.)*

### 2. Deploy Script PHP dan Folder Gambar
1. Upload seluruh file PHP dari whileYah/src/backend/ ke direktori server web service (saat ini aktif di /var/www/html/hybrid/160424032/simobile/ pada ubaya.fun).
2. Buat subfolder images di dalam folder web service tersebut, lalu berikan hak akses tulis (chmod 777 images atau izin write melalui WinSCP) agar fitur upload foto kamera (upload_foto.php) dapat menyimpan file gambar.

### 3. Konfigurasi Base URL dan Daftar Endpoint API
Base URL REST API yang digunakan oleh frontend saat ini adalah:
https://ubaya.fun/hybrid/160424032/simobile/

Base URL tersebut dikonfigurasi di file:
- whileYah/src/app/login.ts
- whileYah/src/app/data-produk.ts
- whileYah/src/app/data-transaksi.ts
- whileYah/src/app/data-profil.ts
- whileYah/src/app/produkbaru/produkbaru.page.ts dan whileYah/src/app/editproduk/editproduk.page.ts (URL target hasil upload gambar)

Daftar endpoint API yang tersedia:
- login.php (POST) - Parameter: username, password - Verifikasi login pengguna dan mengambil nama_lengkap serta id_toko.
- produk.php (GET) - Parameter: id_toko - Daftar semua produk beserta stok pada cabang toko terkait.
- produk_detail.php (GET) - Parameter: id - Detail produk beserta array nested detail_stok semua cabang.
- new_produk.php (POST) - Parameter: nama, url_gambar, stok, harga_beli, harga_jual, kategori, id_toko - Tambah produk baru dan inisialisasi stok di seluruh toko.
- update_produk.php (POST) - Parameter: id_produk, nama, url_gambar, stok, harga_beli, harga_jual, kategori, id_toko - Ubah data produk dan stok cabang terkait.
- delete_produk.php (POST) - Parameter: id_produk - Hapus produk (ditolak jika sudah tercatat pada transaksi).
- upload_foto.php (POST) - Parameter: name, base64 - Decode dan simpan gambar hasil kamera ke folder images.
- transaksi.php (GET) - Parameter: id_toko (opsional) - Daftar transaksi dalam format Nested JSON (pelanggan, toko, items).
- transaksi_detail.php (GET) - Parameter: id - Detail 1 transaksi dalam format Nested JSON.
- new_transaksi.php (POST) - Parameter: tanggal, total_bayar, nama_pelanggan, id_toko, items - Simpan transaksi dan detail transaksi setelah pengecekan kecukupan stok.
- pengguna.php (GET) - Parameter: username atau id - Ambil data profil pengguna.
- toko.php (POST) - Parameter: id - Ambil detail profil toko.
- update_pengguna.php (POST) - Parameter: id_pengguna, nama_lengkap, email, nomor_telepon, password_baru - Update profil pengguna.
- update_toko.php (POST) - Parameter: id_toko, nama, alamat, bio, jam_buka, jam_tutup, instagram - Update profil toko.
- get_location.php (GET) - Parameter: id (opsional) - Daftar lokasi cabang (nama, alamat, jam_buka, jam_tutup, latitude, longitude).

### 4. Kredensial Akun Pengujian Aplikasi
Gunakan akun berikut pada halaman Login:
- Username: marni
- Password: pusat
(Terhubung dengan Toko 1: Toko Bu Marni - Pusat)

## Cara Instalasi dan Menjalankan Frontend

1. Masuk ke folder proyek Ionic Angular:
   cd whileYah
2. Install seluruh dependency dari package.json:
   npm install
3. Jalankan aplikasi di browser lokal (mode development):
   ionic serve
   Aplikasi berjalan di http://localhost:8100. Tekan F12 (Inspect Element) dan aktifkan mode Device Toolbar untuk tampilan mobile.

## Cara Build dan Menguji PWA + Mode Offline

Catatan: Pada whileYah/src/app/app.module.ts, Service Worker dikonfigurasi dengan enabled: !isDevMode(). Artinya PWA installable dan offline shell hanya aktif pada production build, bukan saat ionic serve.

1. Lakukan production build dari dalam folder whileYah:
   ionic build --prod
   Hasil build PWA (index.html, manifest.webmanifest, ngsw-worker.js, ngsw.json, serta folder assets dan svg) akan dibuat di folder whileYah/www/.
2. Jalankan folder whileYah/www/ menggunakan web server statis atau upload isi folder www/ ke hosting HTTPS PWA (misalnya pwa[NRP].ubaya.fun sesuai konfigurasi server masing-masing).
3. Skenario pengujian offline:
   - Buka aplikasi saat online, login menggunakan akun uji (marni / pusat), lalu buka tab Produk agar Service Worker dan IndexedDB (SimobileDB) terisi cache produk.
   - Matikan koneksi internet (atau aktifkan Offline pada tab Network di Chrome DevTools).
   - Jika berada di tab Produk dan memuat ulang data, banner mode offline tampil bersama daftar produk cache terakhir dari IndexedDB; saat internet kembali menyala, data otomatis tersinkron ulang dalam beberapa detik.
   - Jika aplikasi PWA ditutup atau di-refresh dari awal dalam kondisi offline total, aplikasi langsung mengarahkan ke halaman fallback /offline dengan tombol Coba Lagi dan Lihat Produk Offline (Cache).

## Cara Akses Aplikasi (PWA) melalui Mobile Phone

1. Mengakses tautan (https://pwa160424118.ubaya.fun)  
2. Klik install pada pop-up browser atau klik 'unduh dan buat pintasan' melalui menu browser  
3. Tunggu proses instalasi sampai selesai  
4. Aplikasi SIMOBILE siap digunakan  

## Struktur Halaman dan Service Utama

- Halaman (whileYah/src/app/): login, dashboard, produk, produkdetail, produkbaru, editproduk, keranjang, transaksi, profile, pengaturan, cabang, about, logout, offline.
- Service (whileYah/src/app/): login.ts, data-produk.ts, data-transaksi.ts, data-keranjang.ts, data-profil.ts, dexieservice.ts.

## Screenshot Aplikasi

### 1. Halaman Login
![Halaman Login](whileYah/src/assets/image/login.png)

### 2. Halaman Dashboard
![Halaman Dashboard](whileYah/src/assets/image/dashboard.png)

### 3. Halaman Daftar Produk
![Halaman Produk](whileYah/src/assets/image/produk.png)

### 4. Halaman Tambah Produk Baru
![Halaman Tambah Produk](whileYah/src/assets/image/produkbaru.png)

### 5. Halaman Detail Produk
![Halaman Detail Produk](whileYah/src/assets/image/produkdetail.png)

### 6. Halaman Edit Produk
![Halaman Edit Produk](whileYah/src/assets/image/editproduk.png)

### 7. Halaman Keranjang Belanja
![Halaman Keranjang](whileYah/src/assets/image/keranjang.png)

### 8. Halaman Riwayat Transaksi
![Halaman Transaksi](whileYah/src/assets/image/transaksi.png)

### 9. Halaman Profil Pengguna
![Halaman Profil](whileYah/src/assets/image/profil.png)

### 10. Halaman Pengaturan
![Halaman Pengaturan](whileYah/src/assets/image/pengaturan.png)
![Halaman Pengaturan](whileYah/src/assets/image/darkmode.png)

### 11. Halaman Tentang Aplikasi
![Halaman Tentang Aplikasi](whileYah/src/assets/image/tentang.png)

### 12. Fitur Logout
![Fitur Logout](whileYah/src/assets/image/logout.png)

### 13. Halaman Lokasi Cabang
![Halaman Lokasi Cabang](whileYah/src/assets/image/lokasi.png)

### 14. Halaman Mode Offline
![Halaman Mode Offline](whileYah/src/assets/image/offlinemode.png)

---

**Dibuat oleh:** whileYah  
**Anggota Kelompok:**
- Leonardo Edbert Yongnata (160424024)
- Nicholas Kenneth Mulyajaya (160424032)
- Stefanus Peter Hartono (160424118)
- Hans Stephen Santoso (160424042)
