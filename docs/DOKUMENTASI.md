# Dokumentasi Teknis Website Kantin

Dokumen ini menjelaskan cara memasang, menjalankan, memakai, dan mengembangkan Website Kantin (Adifah Kantin dan Katering). Isinya mencakup kebutuhan sistem, instalasi, struktur database, daftar route, logika bisnis, penjelasan lengkap kode backend dan frontend (termasuk middleware dan animasi), panduan pengguna, pemecahan masalah, dan script presentasi.

## Ringkasan

| Item | Keterangan |
|---|---|
| Nama aplikasi | Website Kantin (KantinAdifah) |
| Jenis | Aplikasi web pemesanan makanan dan antrean |
| Backend | Laravel 13 (PHP 8.3 ke atas) |
| Frontend | React 18, Inertia.js 2, Tailwind CSS 3 |
| Database | MySQL (lewat Laragon) atau SQLite |
| Build tool | Vite |
| Pengguna | Pembeli (tanpa login), kasir, dan admin (dengan login) |

# 1. Gambaran Umum

## 1.1 Latar belakang

Website ini dibuat untuk mengurangi antrean di kasir kantin. Pembeli memesan langsung dari meja lewat HP, mendapat nomor antrean, dan memantau status pesanannya. Staf dapur menerima pesanan, memprosesnya, dan menandai pesanan siap dari satu dashboard.

## 1.2 Fitur utama

**Untuk pembeli (tanpa login):**

- Melihat daftar menu per kategori, dengan pencarian, pengurutan (nama atau harga), dan filter "hanya yang tersedia".
- Memilih lauk tambahan untuk menu tertentu (misalnya menu nasi).
- Keranjang belanja yang tersimpan di browser.
- Checkout dengan nama, nomor HP (opsional), tipe pesanan (makan di tempat atau bungkus), dan metode bayar (tunai, transfer, QRIS).
- Mendapat nomor antrean harian (A-001, A-002, dan seterusnya) dan kode pesanan unik.
- Memantau status pesanan yang diperbarui otomatis setiap 5 detik.
- Melacak pesanan dengan kode pesanan atau nomor antrean hari ini.

**Untuk staf (dengan login):**

- Dashboard pesanan aktif per status (menunggu, diproses, siap diambil), diperbarui otomatis setiap 5 detik.
- Menerima, menolak, menandai siap, dan menyelesaikan pesanan.
- Statistik jumlah pesanan selesai dan omzet hari ini.
- Halaman **Penghasilan**: total, jumlah transaksi, rata-rata, grafik, dan daftar transaksi untuk hari ini, 7 hari, atau 30 hari terakhir.
- Transaksi lama dihapus otomatis setelah 6 bulan, kecuali bulan yang dicentang untuk disimpan permanen.
- Mengelola menu (khusus admin): tambah, edit, upload foto, atur stok, aktif/nonaktif, hapus.
- Mengelola lauk tambahan beserta harganya (khusus admin).

**Fitur tampilan:**

- Responsif untuk HP, tablet, dan desktop.
- Mode gelap dan pengaturan ukuran teks (normal, besar, sangat besar).
- Animasi ringan berbasis CSS.

## 1.3 Peran pengguna

| Peran | Akses | Login |
|---|---|---|
| Pembeli | Halaman Menu, Keranjang, Antrean | Tidak perlu |
| Kasir | Dashboard Dapur dan Penghasilan | Wajib, lewat `/dapur/masuk` |
| Admin | Semua halaman di bawah `/dapur`, termasuk Kelola menu dan lauk | Wajib, lewat `/dapur/masuk` |

Akun staf disimpan di tabel `admin`, dengan kolom `role` berisi `admin` atau `kasir`. Login memakai guard autentikasi `admin`, terpisah dari tabel `users` bawaan Laravel. Pembatasan halaman Kelola menu dilakukan middleware `role:admin` (lihat bagian 11.3).

# 2. Teknologi dan Kebutuhan Sistem

## 2.1 Teknologi yang dipakai

| Komponen | Teknologi | Versi |
|---|---|---|
| Bahasa server | PHP | 8.3 atau lebih baru |
| Framework backend | Laravel | 13 |
| Penghubung backend-frontend | Inertia.js (`inertiajs/inertia-laravel`, `@inertiajs/react`) | 2 |
| Library tampilan | React | 18 |
| Styling | Tailwind CSS dan plugin `@tailwindcss/forms` | 3 |
| Route di JavaScript | Ziggy (`tightenco/ziggy`) | 2 |
| Build tool | Vite | 8 |
| Database | MySQL / MariaDB, atau SQLite | - |

## 2.2 Kebutuhan perangkat lunak

- PHP 8.3 atau lebih baru, dengan ekstensi `pdo_mysql` (atau `pdo_sqlite`), `mbstring`, `openssl`, `fileinfo`.
- Composer 2.
- Node.js 20.19 atau lebih baru dan npm.
- MySQL 8 / MariaDB 10, atau SQLite.
- Disarankan memakai **Laragon** di Windows, karena sudah menyediakan PHP, MySQL, dan web server.

# 3. Instalasi

## 3.1 Langkah instalasi

1. Salin folder project ke `C:\laragon\www\Kantin` (atau folder web server lain).
2. Buka terminal di folder project, lalu pasang dependensi PHP:

```
composer install
```

3. Pasang dependensi JavaScript:

```
npm install
```

4. Buat file konfigurasi dari contoh, lalu buat kunci aplikasi:

```
copy .env.example .env
php artisan key:generate
```

5. Atur koneksi database di file `.env` (lihat bagian 3.2).
6. Buat tabel dan isi data awal:

```
php artisan migrate --seed
```

7. Hubungkan folder penyimpanan foto ke folder publik. Langkah ini wajib, karena tanpa langkah ini foto menu tidak akan tampil:

```
php artisan storage:link
```

8. Jalankan aplikasi (lihat bagian 3.3).

**Memperbarui database lama:** jika database sudah dipakai sebelum fitur peran dan penghasilan ditambahkan, cukup jalankan `php artisan migrate`. Perintah ini menambah kolom `role` ke tabel `admin` (akun `admin` otomatis menjadi admin, akun lain menjadi kasir) dan membuat tabel `arsip_bulan`, tanpa menghapus data yang ada.

## 3.2 Konfigurasi database

File `.env.example` memakai SQLite secara bawaan. Untuk MySQL di Laragon, buat database kosong (misalnya `kantin`) lewat HeidiSQL atau phpMyAdmin, lalu ubah bagian ini di `.env`:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=kantin
DB_USERNAME=root
DB_PASSWORD=
```

Pengaturan lain yang disarankan:

```
APP_NAME=KantinAdifah
APP_URL=http://kantin.test
APP_TIMEZONE=Asia/Jakarta
```

Catatan: `config/app.php` saat ini menulis timezone langsung sebagai `'UTC'`, sehingga baris `APP_TIMEZONE` di atas belum berpengaruh. Lihat bagian 14 (Keterbatasan) untuk dampaknya.

Untuk SQLite, cukup pastikan file `database/database.sqlite` ada, lalu biarkan `DB_CONNECTION=sqlite`.

## 3.3 Menjalankan aplikasi

**Mode pengembangan (development):**

Cara paling mudah, menjalankan server Laravel, queue worker, dan Vite sekaligus:

```
composer dev
```

Atau jalankan di dua terminal terpisah:

```
php artisan serve
```

```
npm run dev
```

Buka `http://localhost:8000`, atau `http://kantin.test` kalau memakai virtual host Laragon.

**Penjadwal (scheduler):**

Penghapusan otomatis transaksi lama dijalankan oleh scheduler Laravel setiap hari pukul 01.00. Perintah `composer dev` **tidak** menyalakan scheduler, jadi jalankan di terminal terpisah:

```
php artisan schedule:work
```

Di server produksi Windows, buat tugas di **Task Scheduler** yang menjalankan perintah berikut setiap menit dari folder project:

```
php artisan schedule:run
```

Tanpa scheduler, transaksi lama tidak pernah terhapus otomatis. Penghapusan juga bisa dijalankan manual dengan `php artisan kantin:hapus-transaksi-lama`.

**Mode produksi:**

```
npm run build
php artisan optimize
```

Perintah `npm run build` menghasilkan file siap pakai di `public/build`. Setelah itu `npm run dev` tidak perlu dijalankan lagi.

## 3.4 Akun bawaan

Seeder membuat dua akun staf:

| Username | Password | Nama | Peran | Akses |
|---|---|---|---|---|
| `admin` | `admin123` | Administrator Kantin | `admin` | Dapur, Penghasilan, Kelola menu |
| `kasir` | `kasir123` | Kasir Kantin | `kasir` | Dapur, Penghasilan |

**Penting:** ganti password ini sebelum website dipakai sungguhan. Akun bisa diubah lewat `php artisan tinker` atau dengan mengubah `database/seeders/AdminSeeder.php` lalu menjalankan `php artisan db:seed --class=AdminSeeder`. Peran akun ditentukan oleh kolom `role` di tabel `admin`.

## 3.5 Data awal dari seeder

| Seeder | Isi |
|---|---|
| `AdminSeeder` | 2 akun staf: `admin` (peran admin) dan `kasir` (peran kasir) |
| `KategoriSeeder` | Makanan, Minuman, Es Krim |
| `MenuSeeder` | 34 menu (13 makanan, 11 minuman, 10 es krim) |
| `LaukSeeder` | 6 lauk (Tempe, Tahu, Sayur, Sambal, Krupuk, Telur), dipasang ke semua menu yang namanya diawali "Nasi " |
| `PesananSeeder` | 3 contoh pesanan (lihat catatan di bagian 14) |

# 4. Struktur Project

```
Kantin/
├── app/
│   ├── Http/
│   │   ├── Controllers/        → MenuController, PesananController, AntreanController,
│   │   │                         DapurController, KelolaController, AuthController,
│   │   │                         PenghasilanController
│   │   ├── Middleware/         → HandleInertiaRequests, EnsureRole (cek peran)
│   │   └── Requests/           → validasi input (Form Request)
│   ├── Models/                 → Kategori, Menu, Lauk, Pesanan, DetailPesanan, Admin,
│   │                             ArsipBulan
│   ├── Providers/              → AppServiceProvider
│   └── Services/               → PesananService, PenghasilanService
├── bootstrap/app.php           → konfigurasi routing, middleware, exception
├── config/auth.php             → guard "admin" dan provider "admins"
├── database/
│   ├── migrations/             → struktur tabel
│   └── seeders/                → data awal
├── public/
│   ├── images/logo.png         → logo kantin
│   └── storage                 → link ke storage/app/public (foto menu)
├── resources/
│   ├── css/app.css             → Tailwind, warna tema, mode gelap
│   ├── js/
│   │   ├── app.jsx             → titik masuk React + Inertia
│   │   ├── Layouts/KantinLayout.jsx
│   │   ├── Pages/Kantin/       → Menu, Keranjang, Antrean, Dapur, Kelola,
│   │   │                         Login, Penghasilan
│   │   ├── Components/Kantin/Icon.jsx
│   │   └── lib/                → cart.jsx (keranjang), format.js (format tampilan)
│   └── views/app.blade.php     → kerangka HTML
├── routes/web.php              → daftar URL
├── routes/console.php          → perintah & jadwal hapus transaksi lama
├── storage/app/public/menu/    → file foto menu yang diunggah
├── tailwind.config.js          → warna brand dan animasi
└── vite.config.js
```

File bawaan Laravel Breeze (`Controllers/Auth`, `ProfileController`, `Pages/Auth`, `Pages/Profile`, `Dashboard.jsx`, `Welcome.jsx`, `routes/auth.php`) masih ada tetapi tidak dipakai oleh fitur kantin.

# 5. Arsitektur

## 5.1 Pola yang dipakai

Aplikasi memakai pola **MVC dengan lapisan Service**:

| Lapisan | Tanggung jawab |
|---|---|
| Route | Memetakan URL ke controller dan memasang middleware |
| Middleware | Mengecek login dan peran, membatasi jumlah request, membagikan data ke semua halaman |
| Form Request | Memvalidasi input |
| Controller | Dibuat tipis: memanggil service atau model, lalu mengirim data ke halaman |
| Service | Logika bisnis (`PesananService` untuk pesanan, `PenghasilanService` untuk laporan dan penghapusan data lama) |
| Model | Akses database lewat Eloquent |
| Page (React) | Tampilan, dirender oleh Inertia |

## 5.2 Alur sebuah request

```
Browser
  → routes/web.php
  → Middleware (auth:admin / role:admin / throttle / HandleInertiaRequests)
  → Form Request (validasi)
  → Controller
  → Service (PesananService / PenghasilanService)
  → Model Eloquent → Database
  → Inertia::render('Kantin/...', data)  atau  redirect / back()
  → Halaman React diperbarui tanpa reload penuh
```

## 5.3 Cara Inertia bekerja

- **Kunjungan pertama:** Laravel mengirim `app.blade.php` berisi data halaman dalam format JSON. React membaca data itu lalu merender halaman.
- **Kunjungan berikutnya:** klik link atau kirim form dikirim sebagai request AJAX. Laravel hanya membalas JSON, dan React mengganti isi halaman tanpa memuat ulang browser.
- **Polling:** halaman Antrean dan Dapur memakai `usePoll(5000)` untuk meminta ulang sebagian data (*partial reload*) setiap 5 detik.

# 6. Database

## 6.1 Diagram relasi

```
kategori 1 ──── * menu * ──── * lauk
                  │      (lewat tabel menu_lauk)
                  │ 1
                  │
                  * 
            detail_pesanan * ──── 1 pesanan

admin        (berdiri sendiri, untuk login staf beserta perannya)
arsip_bulan  (berdiri sendiri, bulan yang transaksinya disimpan permanen)
```

Keterangan: `1 ── *` berarti satu-ke-banyak, `* ── *` berarti banyak-ke-banyak.

## 6.2 Tabel kategori

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `nama_kategori` | varchar(255) | Contoh: Makanan, Minuman, Es Krim |
| `created_at`, `updated_at` | timestamp | |

## 6.3 Tabel menu

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `kategori_id` | bigint, FK → kategori.id | Hapus kategori = menu ikut terhapus (cascade) |
| `nama` | varchar(255) | |
| `deskripsi` | text, null | Contoh: "3 pcs" |
| `harga` | decimal(12,2) | |
| `foto` | varchar(255), null | Path file di disk `public`, contoh `menu/abc.jpg` |
| `stok` | int, default 0 | Berkurang saat dipesan, kembali saat pesanan dibatalkan |
| `tersedia` | boolean, default true | Menu nonaktif tidak bisa dipesan |
| `created_at`, `updated_at` | timestamp | |

## 6.4 Tabel lauk

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `nama` | varchar(255) | |
| `harga` | decimal(12,2), default 0 | Harga tambahan per porsi |
| `tersedia` | boolean, default true | |
| `created_at`, `updated_at` | timestamp | |

## 6.5 Tabel menu_lauk (pivot)

| Kolom | Tipe | Keterangan |
|---|---|---|
| `menu_id` | bigint, FK → menu.id | Cascade |
| `lauk_id` | bigint, FK → lauk.id | Cascade |

Primary key gabungan (`menu_id`, `lauk_id`), sehingga pasangan yang sama tidak bisa tersimpan dua kali.

## 6.6 Tabel pesanan

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `kode_pesanan` | varchar(255), unique | Format `ORD-YYYYMMDD-NNN-XXXX` |
| `nomor_antrean` | varchar(20), null | Format `A-NNN`, diulang dari 001 setiap hari |
| `nama_pembeli` | varchar(255) | |
| `no_hp` | varchar(255), null | Hanya ditampilkan ke staf |
| `tipe_pesanan` | varchar(20), default `dine_in` | `dine_in` atau `take_away` |
| `total` | decimal(12,2), default 0 | Dihitung di server |
| `metode_bayar` | varchar(255), default `cash` | `cash`, `transfer`, atau `qris` |
| `status` | varchar(255), default `menunggu` | Lihat bagian 8.1 |
| `jumlah_panggilan` | int unsigned, default 0 | |
| `waktu` | timestamp | Waktu pesanan dibuat |
| `created_at`, `updated_at` | timestamp | |

## 6.7 Tabel detail_pesanan

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `pesanan_id` | bigint, FK → pesanan.id | Cascade |
| `menu_id` | bigint, FK → menu.id | Cascade |
| `jumlah` | int unsigned | |
| `harga_satuan` | decimal(12,2) | Harga menu + lauk **saat dipesan** (tidak ikut berubah jika harga menu diubah) |
| `catatan` | text, null | Gabungan lauk dan catatan pembeli, contoh `Lauk: Tempe, Telur \| Pedas` |
| `created_at`, `updated_at` | timestamp | |

## 6.8 Tabel admin

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `username` | varchar(255), unique | |
| `password` | varchar(255) | Disimpan dalam bentuk hash (bcrypt) |
| `nama` | varchar(255) | |
| `role` | varchar(20), default `kasir` | `admin` (akses penuh) atau `kasir` (tanpa Kelola menu) |
| `remember_token` | varchar(100), null | Untuk opsi "ingat saya" |
| `created_at`, `updated_at` | timestamp | |

## 6.9 Tabel arsip_bulan

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK | |
| `periode` | varchar(7), unique | Bulan yang disimpan permanen, format `YYYY-MM`, contoh `2026-12` |
| `created_at`, `updated_at` | timestamp | |

Tabel ini berisi bulan yang dicentang di halaman Penghasilan. Transaksi di bulan-bulan ini tidak ikut terhapus otomatis setelah 6 bulan (lihat bagian 8.7).

Tabel bawaan Laravel lainnya: `users`, `password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`.

# 7. Daftar Route

## 7.1 Route publik (pembeli)

| Method | URL | Nama route | Controller | Middleware |
|---|---|---|---|---|
| GET | `/` | `menu` | `MenuController@index` | - |
| GET | `/keranjang` | `keranjang` | `MenuController@keranjang` | - |
| POST | `/pesanan` | `pesanan.store` | `PesananController@store` | `throttle:20,1` |
| GET | `/antrean` | `antrean` | `AntreanController@index` | - |

Halaman `/antrean` menerima parameter opsional `?kode=ORD-...` untuk menampilkan satu pesanan.

## 7.2 Route staf: login

| Method | URL | Nama route | Controller | Middleware |
|---|---|---|---|---|
| GET | `/dapur/masuk` | `dapur.login` | `AuthController@showLoginForm` | `guest:admin` |
| POST | `/dapur/masuk` | - | `AuthController@login` | `guest:admin`, `throttle:10,1` |

## 7.3 Route staf: setelah login (middleware auth:admin)

| Method | URL | Nama route | Controller | Peran |
|---|---|---|---|---|
| GET | `/dapur` | `dapur` | `DapurController@index` | admin, kasir |
| PATCH | `/dapur/pesanan/{pesanan}/status` | `dapur.status` | `DapurController@status` | admin, kasir |
| POST | `/dapur/pesanan/{pesanan}/panggil` | `dapur.panggil` | `DapurController@panggil` | admin, kasir |
| POST | `/dapur/keluar` | `dapur.logout` | `AuthController@logout` | admin, kasir |
| GET | `/dapur/penghasilan` | `penghasilan` | `PenghasilanController@index` | admin, kasir |
| POST | `/dapur/penghasilan/simpan-bulan` | `penghasilan.simpan` | `PenghasilanController@simpanBulan` | admin, kasir |
| GET | `/dapur/kelola` | `kelola` | `KelolaController@index` | admin |
| POST | `/dapur/kelola/menu` | `kelola.menu.store` | `KelolaController@simpanMenu` | admin |
| PUT | `/dapur/kelola/menu/{menu}` | `kelola.menu.update` | `KelolaController@simpanMenu` | admin |
| PATCH | `/dapur/kelola/menu/{menu}/tersedia` | `kelola.menu.toggle` | `KelolaController@toggleMenu` | admin |
| DELETE | `/dapur/kelola/menu/{menu}` | `kelola.menu.destroy` | `KelolaController@hapusMenu` | admin |
| POST | `/dapur/kelola/lauk` | `kelola.lauk.store` | `KelolaController@simpanLauk` | admin |
| PUT | `/dapur/kelola/lauk/{lauk}` | `kelola.lauk.update` | `KelolaController@simpanLauk` | admin |
| DELETE | `/dapur/kelola/lauk/{lauk}` | `kelola.lauk.destroy` | `KelolaController@hapusLauk` | admin |

Route berperan **admin** berada di grup middleware `role:admin`. Kasir yang membukanya mendapat error **403 Forbidden**.

Halaman `/dapur/penghasilan` menerima parameter opsional `?rentang=hari`, `minggu`, atau `bulan` (default `hari`).

Parameter `{pesanan}`, `{menu}`, dan `{lauk}` memakai Route Model Binding: jika ID tidak ditemukan, Laravel otomatis membalas 404.

Pengalihan otomatis (diatur di `bootstrap/app.php`):

- Tamu yang membuka halaman `/dapur...` dialihkan ke `/dapur/masuk`.
- Staf yang sudah login dan membuka `/dapur/masuk` dialihkan ke `/dapur`.

Daftar lengkap route bisa dilihat dengan perintah `php artisan route:list`.

# 8. Logika Bisnis

## 8.1 Status pesanan

```
            Terima               Tandai siap           Selesai
menunggu ───────────► diproses ──────────────► siap ───────────► selesai
    │
    │ Tolak
    ▼
dibatalkan   (stok dikembalikan)
```

| Status | Label di layar | Arti |
|---|---|---|
| `menunggu` | Menunggu konfirmasi | Pesanan baru masuk |
| `diproses` | Sedang dimasak | Diterima staf, sedang dibuat |
| `siap` | Siap diambil | Pembeli diminta mengambil di counter |
| `selesai` | Selesai | Pesanan sudah diambil, masuk statistik omzet |
| `dibatalkan` | Dibatalkan | Ditolak staf, stok dikembalikan |

Pesanan berstatus `menunggu`, `diproses`, dan `siap` dianggap **aktif** dan tampil di dashboard dapur serta papan antrean.

## 8.2 Pembuatan pesanan (PesananService::buat)

Semua langkah berjalan di dalam satu **transaksi database**. Jika satu langkah gagal, seluruh perubahan dibatalkan.

1. Mengambil data menu yang dipesan dan **mengunci barisnya** (`lockForUpdate`), supaya dua pesanan bersamaan tidak membuat stok minus.
2. Mengecek setiap menu: harus `tersedia` dan stoknya cukup untuk jumlah total yang dipesan.
3. Membuat nomor antrean: jumlah pesanan hari ini + 1, diformat `A-001`.
4. Membuat kode pesanan: `ORD-` + tanggal + nomor urut + 4 huruf acak.
5. Menyimpan pesanan dengan status `menunggu`.
6. Untuk setiap item:
   - Memastikan lauk yang dipilih memang terhubung ke menu itu dan sedang tersedia.
   - Menghitung harga satuan = harga menu + jumlah harga lauk, **diambil dari database**.
   - Menyimpan detail pesanan.
   - Mengurangi stok menu.
7. Menyimpan total pesanan.

## 8.3 Perubahan status (PesananService::ubahStatus)

- Jika status baru sama dengan status lama, tidak ada perubahan.
- Jika status baru `dibatalkan`, stok setiap menu dalam pesanan dikembalikan.
- Perubahan berjalan di dalam transaksi.

## 8.4 Aturan menu dan lauk

- Menu yang **sudah pernah dipesan tidak bisa dihapus**, untuk menjaga riwayat pesanan. Staf diminta menonaktifkannya.
- Saat foto menu diganti atau menu dihapus, file foto lama ikut dihapus dari disk.
- Lauk yang dinonaktifkan tidak muncul di pilihan pembeli dan ditolak jika tetap dikirim.

## 8.5 Statistik dapur

- **Selesai hari ini:** jumlah pesanan berstatus `selesai` dengan tanggal `waktu` hari ini.
- **Omzet hari ini:** jumlah `total` dari pesanan tersebut. Kartu ini bisa diklik untuk membuka halaman Penghasilan.

## 8.6 Laporan penghasilan

| Rentang | Periode | Grafik |
|---|---|---|
| `hari` | Hari ini sampai saat ini | 24 batang, satu per jam |
| `minggu` | 7 hari terakhir, termasuk hari ini | Satu batang per hari |
| `bulan` | 30 hari terakhir, termasuk hari ini | Satu batang per hari |

- Hanya pesanan berstatus **selesai** yang dihitung.
- Ditampilkan: total penghasilan, jumlah transaksi, rata-rata per transaksi, grafik, dan maksimal 100 transaksi terbaru.
- Jam atau hari tanpa transaksi tetap muncul di grafik dengan nilai 0.

## 8.7 Penghapusan otomatis transaksi lama

1. Perintah `kantin:hapus-transaksi-lama` dijadwalkan berjalan setiap hari pukul 01.00 (waktu aplikasi).
2. Pesanan berstatus **selesai** atau **dibatalkan** yang lebih tua dari 6 bulan dihapus, beserta detailnya.
3. Pesanan di bulan yang dicentang "simpan" (tercatat di tabel `arsip_bulan`) **tidak** dihapus.
4. Pesanan yang masih aktif (menunggu, diproses, siap) tidak pernah dihapus.
5. Halaman Penghasilan menampilkan bulan ini dan 6 bulan sebelumnya, beserta tanggal mulai terhapusnya (tanggal 1 bulan itu ditambah 6 bulan). Bulan lebih lama yang disimpan juga tetap tampil.

**Penting:** data yang sudah terhapus tidak bisa dikembalikan. Penghapusan hanya berjalan jika scheduler menyala (lihat bagian 3.3).

## 8.8 Pencarian pesanan di halaman Antrean

| Input | Dicari sebagai |
|---|---|
| `ORD-20261203-007-AB12` | Kode pesanan (semua tanggal) |
| `A-007` atau `a-007` | Nomor antrean, hanya pesanan hari ini |
| `7` atau `007` | Diubah menjadi `A-007`, hanya pesanan hari ini |

Jika ada lebih dari satu pesanan yang cocok, yang ditampilkan adalah yang terbaru.

## 8.9 Hak akses berdasarkan peran

| Fitur | Admin | Kasir |
|---|---|---|
| Dashboard Dapur, ubah status pesanan | Ya | Ya |
| Halaman Penghasilan, centang simpan bulan | Ya | Ya |
| Kelola menu dan lauk | Ya | Tidak (tombol disembunyikan, URL ditolak 403) |

# 9. Validasi Input

| Form Request | Kolom | Aturan |
|---|---|---|
| `PesananRequest` | `nama_pembeli` | wajib, teks, maks. 255 |
| | `no_hp` | opsional, teks, maks. 20 |
| | `tipe_pesanan` | wajib, `dine_in` atau `take_away` |
| | `metode_bayar` | wajib, `cash`, `transfer`, atau `qris` |
| | `items` | wajib, array, minimal 1 item |
| | `items.*.menu_id` | wajib, harus ada di tabel menu |
| | `items.*.jumlah` | wajib, bilangan bulat, minimal 1 |
| | `items.*.catatan` | opsional, maks. 500 karakter |
| | `items.*.lauk_ids.*` | bilangan bulat, tidak boleh duplikat |
| `UpdateStatusPesananRequest` | `status` | wajib, salah satu dari 5 status |
| `MenuRequest` | `kategori_id` | wajib, harus ada di tabel kategori |
| | `nama` | wajib, maks. 255 |
| | `harga`, `stok` | wajib, angka, minimal 0 |
| | `foto` | opsional, gambar, maks. 2 MB |
| | `tersedia` | wajib, boolean |
| | `lauk_ids.*` | harus ada di tabel lauk |
| `LaukRequest` | `nama`, `harga`, `tersedia` | wajib; harga minimal 0 |
| `SimpanBulanRequest` | `periode` | wajib, format `YYYY-MM` |
| | `simpan` | wajib, boolean |
| `LoginRequest` | `username`, `password` | wajib |

Jika validasi gagal, pengguna dikembalikan ke form dan pesan error tampil di bawah kolom yang salah.

# 10. Keamanan

| Aspek | Penerapan |
|---|---|
| Harga tidak bisa dimanipulasi | Harga dan total selalu dihitung ulang dari database |
| Stok aman dari pesanan bersamaan | Transaksi database + penguncian baris (`lockForUpdate`) |
| Pembatasan request | Pesanan: 20 per menit. Login: 10 per menit |
| Login staf terpisah | Guard `admin` dengan tabel sendiri |
| Hak akses peran | Middleware `role:admin` menolak kasir (403) dari halaman Kelola menu; tombolnya juga disembunyikan di tampilan |
| Data lama dibersihkan | Transaksi selesai/dibatalkan dihapus otomatis setelah 6 bulan, sehingga data pribadi pembeli (nama, nomor HP) tidak tersimpan selamanya |
| Password | Disimpan sebagai hash, tidak pernah dikirim ke browser |
| Session | Diperbarui saat login (`regenerate`), dihapus saat logout |
| CSRF | Ditangani otomatis oleh Laravel dan Inertia |
| Privasi | Nomor HP pembeli hanya dikirim ke halaman staf |
| Kode pesanan | Mengandung 4 huruf acak sehingga sulit ditebak |
| Riwayat | Menu yang sudah dipesan tidak bisa dihapus |

# 11. Penjelasan Kode Backend (Laravel)

Bab ini menjelaskan semua kode Laravel di project Kantin, dikelompokkan per jenis file. Urutannya mengikuti alur sebuah request: masuk lewat **bootstrap**, ke **routes**, **middleware**, **form request**, **controller**, **service**, **model**, lalu **database**.

## 11.1 Bootstrap: titik awal aplikasi

### bootstrap/app.php

File pertama yang mengatur aplikasi saat dijalankan.

- **`withRouting()`**: mendaftarkan file route `routes/web.php` (halaman web), `routes/console.php` (perintah artisan), dan `/up` (cek apakah server hidup).
- **`withMiddleware()`**:
  - Menambahkan `HandleInertiaRequests` ke semua request web, supaya Laravel bisa mengirim data ke React.
  - `alias()`: mendaftarkan middleware buatan sendiri `EnsureRole` dengan nama pendek `role`, supaya bisa dipakai di route sebagai `role:admin`.
  - `redirectGuestsTo`: kalau orang yang belum login membuka halaman `/dapur...`, ia diarahkan ke **login dapur**; selain itu ke login biasa.
  - `redirectUsersTo`: kalau admin yang sudah login membuka halaman login, ia langsung diarahkan ke **dashboard dapur**.
- **`withExceptions()`**: error ditampilkan sebagai JSON hanya untuk request API. Selain itu error ditampilkan sebagai halaman biasa.

### app/Providers/AppServiceProvider.php

Tempat konfigurasi global. Isinya hanya `Vite::prefetch(concurrency: 3)`, yaitu browser memuat file JavaScript halaman lain di latar belakang (3 file sekaligus) supaya perpindahan halaman terasa cepat.

## 11.2 Routes: daftar URL

### routes/web.php

Menentukan URL apa ditangani controller mana.

**Route publik (pembeli, tanpa login):**

| Method | URL | Controller | Fungsi |
|---|---|---|---|
| GET | `/` | `MenuController@index` | Halaman menu |
| GET | `/keranjang` | `MenuController@keranjang` | Halaman keranjang |
| POST | `/pesanan` | `PesananController@store` | Kirim pesanan (dibatasi `throttle:20,1`, maksimal 20 request per menit) |
| GET | `/antrean` | `AntreanController@index` | Pantau antrean |

**Route dapur (prefix /dapur):**

- Grup **`guest:admin`** hanya bisa diakses admin yang **belum** login: `GET/POST /dapur/masuk` (login dibatasi `throttle:10,1` untuk mencegah tebak password).
- Grup **`auth:admin`** hanya untuk admin yang **sudah** login:
  - `/dapur`: dashboard pesanan
  - `PATCH /dapur/pesanan/{pesanan}/status`: ubah status pesanan
  - `POST /dapur/pesanan/{pesanan}/panggil`: tambah hitungan panggilan
  - `POST /dapur/keluar`: logout
  - `/dapur/penghasilan`: halaman penghasilan (admin dan kasir)
  - `POST /dapur/penghasilan/simpan-bulan`: mencentang atau melepas centang bulan yang disimpan permanen
- Grup **`role:admin`**, berada di dalam grup `auth:admin`, hanya untuk staf berperan **admin**. Kasir yang membukanya mendapat error 403:
  - `/dapur/kelola` beserta CRUD menu dan lauk (`POST` tambah, `PUT` edit, `PATCH` aktif/nonaktif, `DELETE` hapus)

`{pesanan}`, `{menu}`, dan `{lauk}` memakai **Route Model Binding**: Laravel otomatis mencari data berdasarkan ID di URL. Kalau datanya tidak ada, hasilnya 404.

**Sisa bawaan Laravel Breeze:** `/dashboard`, `/profile`, dan `require auth.php` (login/register user biasa). Bagian ini **tidak dipakai** oleh fitur kantin.

### routes/console.php

Berisi perintah artisan buatan sendiri dan jadwalnya:

- **`kantin:hapus-transaksi-lama`**: memanggil `PenghasilanService->hapusKedaluwarsa()` untuk menghapus transaksi yang lebih dari 6 bulan, kecuali bulan yang dicentang simpan, lalu menampilkan jumlah pesanan yang dihapus.
- **`Schedule::command('kantin:hapus-transaksi-lama')->dailyAt('01:00')`**: menjadwalkan perintah di atas setiap hari pukul 01.00 waktu aplikasi (saat ini UTC, jadi pukul 08.00 WIB). Jadwal ini **hanya berjalan jika scheduler Laravel dinyalakan**, yaitu `php artisan schedule:work` atau `php artisan schedule:run` yang dipanggil setiap menit lewat Task Scheduler/cron.
- **`inspire`**: perintah contoh bawaan Laravel, tidak dipakai.

## 11.3 Middleware: penyaring request

### Apa itu middleware

**Middleware** adalah "penjaga pintu" yang memeriksa setiap request **sebelum** request itu sampai ke controller, dan bisa juga mengolah response **sesudah** controller selesai.

#### Analogi sederhana

Bayangkan dapur kantin punya pintu masuk dengan beberapa petugas berjajar:

1. **Satpam** mengecek apakah kamu staf. Kalau bukan, kamu disuruh ke meja login.
2. **Petugas antrean** mengecek apakah kamu sudah masuk terlalu sering dalam semenit. Kalau iya, kamu disuruh menunggu.
3. **Petugas informasi** menitipkan kartu nama staf yang sedang bertugas, supaya bisa dilihat di semua ruangan.

Baru setelah lolos semua petugas itu, kamu sampai ke **koki (controller)** yang benar-benar mengerjakan pesananmu.

Para petugas itulah middleware. Pengecekannya ditaruh di satu tempat, jadi tidak perlu ditulis ulang di setiap controller.

#### Posisinya dalam alur request

```
Browser → Route → [Middleware 1] → [Middleware 2] → ... → Controller → Response
                        ↑ bisa menolak / mengalihkan di sini
```

Kalau salah satu middleware menolak, request **berhenti di situ** dan controller tidak pernah dijalankan.

#### Middleware yang dipakai di project Kantin

| Middleware | Fungsinya | Contoh di project |
|---|---|---|
| `auth:admin` | Hanya mengizinkan staf yang **sudah login**. Tamu dialihkan ke `/dapur/masuk` | Semua halaman `/dapur`, `/dapur/kelola` |
| `guest:admin` | Kebalikannya: hanya untuk yang **belum login**. Staf yang sudah login dialihkan ke `/dapur` | Halaman login `/dapur/masuk` |
| `role:admin` | Middleware **buatan sendiri** (`EnsureRole`): hanya mengizinkan staf berperan **admin**. Kasir mendapat error 403 | Semua halaman `/dapur/kelola` |
| `throttle:20,1` | Membatasi maksimal **20 request per 1 menit**. Lebih dari itu dibalas error 429 | `POST /pesanan`, untuk mencegah spam pesanan |
| `throttle:10,1` | Maksimal 10 percobaan login per menit | `POST /dapur/masuk`, untuk mencegah tebak password |
| `HandleInertiaRequests` | Menyiapkan data yang **otomatis tersedia di semua halaman React**, misalnya data admin yang sedang login | Dipasang ke semua request web di `bootstrap/app.php` |

Contoh pemasangannya di `routes/web.php`:

```php
Route::middleware('auth:admin')->group(function () {
    Route::get('/', [DapurController::class, 'index'])->name('dapur');
    // ...semua route di dalam grup ini wajib login
});
```

#### Kenapa middleware berguna

Tanpa middleware, setiap method controller harus memulai dengan pengecekan seperti ini:

```php
if (! Auth::guard('admin')->check()) {
    return redirect()->route('dapur.login');
}
```

Pengecekan itu harus diulang di belasan method: `index`, `status`, `simpanMenu`, `hapusMenu`, dan seterusnya. Kalau satu saja lupa, halaman itu bisa dibuka orang yang tidak berhak.

Dengan middleware, aturan itu cukup ditulis **sekali** di route. Controller jadi bersih dan hanya fokus pada tugasnya.

#### Contoh middleware buatan sendiri: EnsureRole

Selain middleware bawaan Laravel, project ini punya satu middleware buatan sendiri di `app/Http/Middleware/EnsureRole.php`, untuk membedakan hak akses **admin** dan **kasir**:

```php
public function handle(Request $request, Closure $next, string ...$roles): Response
{
    abort_unless(in_array($request->user('admin')?->role, $roles, true), 403);

    return $next($request);
}
```

1. `string ...$roles` menerima daftar peran dari route, misalnya `role:admin` atau `role:admin,kasir`.
2. `$request->user('admin')?->role` mengambil peran staf yang sedang login.
3. Jika perannya tidak ada di daftar, `abort_unless(..., 403)` menghentikan request dengan error **403 Forbidden**. Controller tidak dijalankan.
4. Jika cocok, `$next($request)` meneruskan request ke middleware berikutnya atau ke controller.

Middleware ini didaftarkan dengan nama pendek `role` di `bootstrap/app.php`:

```php
$middleware->alias([
    'role' => \App\Http\Middleware\EnsureRole::class,
]);
```

Lalu dipakai di `routes/web.php`, di dalam grup `auth:admin`:

```php
Route::middleware('role:admin')->group(function () {
    Route::get('kelola', [KelolaController::class, 'index'])->name('kelola');
    // ...semua route kelola menu dan lauk
});
```

Urutannya penting: `auth:admin` memastikan staf sudah login, baru `role:admin` memeriksa perannya.

#### Kalimat singkat untuk presentasi

> "Middleware adalah lapisan penyaring yang dijalankan sebelum controller. Di project ini kami memakainya untuk empat hal: memastikan halaman dapur hanya bisa dibuka staf yang login (`auth:admin`), membatasi halaman kelola menu hanya untuk admin dengan middleware buatan sendiri (`role:admin`), membatasi jumlah request agar aman dari spam dan tebak password (`throttle`), dan membagikan data login ke semua halaman React (`HandleInertiaRequests`)."

### Middleware di project ini

### app/Http/Middleware/HandleInertiaRequests.php

Penghubung Laravel dan React.

- `$rootView = 'app'`: halaman pertama dimuat lewat `resources/views/app.blade.php`, lalu React mengambil alih.
- `share()`: data yang **otomatis tersedia di semua halaman React**, yaitu `auth.user` (user biasa) dan `auth.admin` (berisi `id`, `nama`, `username`, dan `role` staf yang login). Frontend memakai `role` untuk menyembunyikan tombol Kelola menu dari kasir. Password tidak ikut dikirim karena hanya kolom tertentu yang diambil dengan `only()`.

### app/Http/Middleware/EnsureRole.php

Middleware **buatan sendiri** untuk membatasi halaman berdasarkan peran staf.

- `handle(Request $request, Closure $next, string ...$roles)`: menerima daftar peran dari route, misalnya `role:admin` atau `role:admin,kasir`.
- `abort_unless(in_array($request->user('admin')?->role, $roles, true), 403)`: jika peran staf yang login tidak ada di daftar itu, request dihentikan dengan **403 Forbidden**.
- `return $next($request)`: jika cocok, request diteruskan ke controller.
- Didaftarkan dengan nama pendek `role` di `bootstrap/app.php`.

Middleware yang dipakai di routes:

- `auth:admin` / `guest:admin`: cek status login dengan guard admin
- `role:admin`: cek peran staf (buatan sendiri, lihat di atas)
- `throttle:X,1`: membatasi X request per menit

## 11.4 Form Request: validasi input (app/Http/Requests)

Setiap Form Request punya dua method:

- `authorize()`: boleh atau tidak menjalankan request ini. Semuanya `true`, karena pembatasan akses sudah dilakukan middleware di route.
- `rules()`: aturan validasi. Kalau gagal, Laravel otomatis mengembalikan user ke form beserta pesan error, dan controller tidak dijalankan.

| File | Dipakai di | Aturan penting |
|---|---|---|
| `PesananRequest` | Checkout | `nama_pembeli` wajib; `tipe_pesanan` hanya `dine_in`/`take_away`; `metode_bayar` hanya `cash`/`transfer`/`qris`; `items` minimal 1; `menu_id` harus ada di tabel menu; `jumlah` minimal 1; `lauk_ids` tidak boleh duplikat (`distinct`) |
| `UpdateStatusPesananRequest` | Ubah status | `status` hanya boleh `menunggu`, `diproses`, `siap`, `selesai`, atau `dibatalkan` |
| `MenuRequest` | Tambah/edit menu | `kategori_id` harus ada; `harga` dan `stok` minimal 0; `foto` harus gambar maksimal 2 MB; `lauk_ids` harus ada di tabel lauk |
| `LaukRequest` | Tambah/edit lauk | `nama` wajib, `harga` minimal 0, `tersedia` boolean |
| `LoginRequest` | Login dapur | `username` dan `password` wajib |
| `SimpanBulanRequest` | Centang simpan bulan | `periode` wajib dengan format `YYYY-MM` (`date_format:Y-m`); `simpan` wajib boolean |
| `KategoriRequest` | — | Sudah dibuat, tapi **belum dipakai** karena belum ada route kelola kategori |
| `Auth/LoginRequest`, `ProfileUpdateRequest` | Breeze | Bawaan, tidak dipakai kantin |

## 11.5 Controller: penerima request (app/Http/Controllers)

Prinsipnya **controller dibuat tipis**: terima request, panggil service atau model, lalu kirim hasilnya ke halaman React dengan `Inertia::render()` atau kembali ke halaman sebelumnya dengan `back()`.

### MenuController

- **`index()`**: mengambil semua kategori dan menu. `Menu::with('lauk')` adalah **eager loading**: lauk diambil sekaligus dalam 1 query, bukan 1 query per menu (masalah N+1). Data diubah dengan `map()` ke format yang dibutuhkan React, dan foto diubah jadi URL lengkap dengan `asset('storage/...')`. Hanya lauk yang `tersedia` yang dikirim.
- **`keranjang()`**: menampilkan halaman keranjang plus **4 saran minuman acak** (`inRandomOrder()->limit(4)`) dari kategori Minuman yang tersedia dan stoknya lebih dari 0. Isi keranjangnya sendiri tidak dari server, tapi dari localStorage browser.

### PesananController

- **`store()`**: menerima `PesananRequest` (sudah tervalidasi), memanggil `PesananService->buat()`, lalu mengarahkan ke `/antrean?kode=ORD-...`. Hanya 2 baris, karena seluruh logikanya ada di Service.

### AntreanController

- **`index()`**: kalau ada `?kode=` di URL, pesanan dicari beserta detail dan menunya (`with('detailPesanans.menu')`). Isinya boleh **kode pesanan** (`ORD-...`) atau **nomor antrean** (`A-007`, `a-007`, atau cukup `7`, yang otomatis diubah menjadi `A-007`). Karena nomor antrean diulang setiap hari, pencarian nomor hanya mencari pesanan **hari ini**, dan jika ada beberapa yang cocok, diambil yang terbaru (`latest('waktu')`). Spasi di awal dan akhir input dibuang (`trim()`). Selain itu diambil semua pesanan aktif (`menunggu`, `diproses`, `siap`) untuk papan antrean. Hasilnya diformat dengan `PesananService->format()`, **tanpa nomor HP** karena halaman ini publik.

### DapurController

- **`index()`**: pesanan aktif untuk dashboard, diformat dengan `format($p, true)` sehingga **nomor HP ikut tampil** untuk staf. Statistiknya berupa jumlah pesanan selesai hari ini dan omzet (`sum('total')`). `clone` dipakai supaya satu query dasar bisa dipakai untuk dua perhitungan.
- **`status()`**: validasi lewat `UpdateStatusPesananRequest`, lalu panggil `ubahStatus()`.
- **`panggil()`**: menambah `jumlah_panggilan` dengan `increment()`. Route-nya ada, tapi **belum ada tombol di halaman Dapur** yang memakainya.

### PenghasilanController

- **`index()`**: membaca `?rentang=` (`hari`, `minggu`, atau `bulan`; nilai lain dianggap `hari`), lalu mengirim ke halaman `Kantin/Penghasilan`: ringkasan dari `PenghasilanService->ringkasan()`, daftar bulan dari `daftarBulan()`, dan masa simpan (`RETENSI_BULAN`, yaitu 6 bulan).
- **`simpanBulan()`**: divalidasi `SimpanBulanRequest`, lalu memanggil `tandaiSimpan()` untuk menyimpan atau melepas bulan dari arsip, kemudian kembali ke halaman sebelumnya.

Kedua method ini bisa dipakai admin maupun kasir.

### KelolaController

Semua route KelolaController dilindungi middleware `role:admin`, jadi hanya bisa dipakai staf berperan admin.

- **`index()`**: data untuk halaman kelola. `withCount('detailPesanans')` menghitung berapa kali menu pernah dipesan, untuk menentukan menu boleh dihapus atau tidak. `with('lauk:id')` hanya mengambil ID lauk supaya ringan.
- **`simpanMenu()`**: dipakai untuk **tambah sekaligus edit**. Kalau `$menu` sudah ada, datanya di-update; kalau belum, dibuat baru.
  - Upload foto: foto lama dihapus, foto baru disimpan ke `storage/app/public/menu`.
  - Tombol hapus foto: file dihapus dan kolom diisi `null`.
  - `$menu->lauk()->sync([...])`: menyamakan relasi lauk dengan pilihan form. Yang dicentang ditambah, yang tidak dicentang dilepas.
- **`toggleMenu()`**: membalik status `tersedia` (aktif jadi nonaktif, dan sebaliknya).
- **`hapusMenu()`**: **menolak menghapus** menu yang sudah pernah dipesan, supaya riwayat pesanan tidak rusak, dan menampilkan saran untuk menonaktifkannya. Kalau aman, foto dihapus dulu, baru datanya.
- **`hapusFoto()`** (private): helper untuk menghapus file foto dari disk.
- **`simpanLauk()` / `hapusLauk()`**: tambah, edit, dan hapus lauk.

### AuthController (login dapur)

- **`showLoginForm()`**: menampilkan halaman `Kantin/Login`.
- **`login()`**: `Auth::guard('admin')->attempt()` mencocokkan username dengan password yang di-hash. Kalau berhasil, **`session()->regenerate()`** mencegah *session fixation*, lalu `redirect()->intended()` mengarahkan ke halaman yang tadi ingin dibuka (default: dashboard). Kalau gagal, user dikembalikan dengan error, dan hanya username yang diisi ulang (password tidak).
- **`logout()`**: keluar, menghapus session (`invalidate`), dan membuat token CSRF baru.

### ProfileController dan folder Auth/*

Bawaan **Laravel Breeze** (register, lupa password, verifikasi email, profil) untuk user biasa. **Tidak dipakai** oleh sistem kantin, karena kantin memakai tabel `admin` sendiri.

### Controller.php

Class dasar kosong yang diturunkan oleh semua controller.

## 11.6 Service: logika bisnis (app/Services)

Ini **inti aplikasi**. Logika dipisah dari controller supaya rapi dan bisa dipakai ulang oleh beberapa controller. Ada dua service: `PesananService` (pesanan) dan `PenghasilanService` (laporan penghasilan dan penghapusan transaksi lama).

### PesananService

### buat(array $data): membuat pesanan

Semuanya dibungkus **`DB::transaction()`**: kalau ada satu langkah yang gagal, semua perubahan dibatalkan.

1. **Ambil dan kunci data menu**: `whereIn(...)->lockForUpdate()`. Baris menu dikunci sampai transaksi selesai, sehingga kalau dua orang memesan menu yang sama di detik yang sama, stoknya tidak bisa jadi minus.
2. **Cek stok**: item dikelompokkan per menu (`groupBy('menu_id')`), lalu jumlahnya dicek. Kalau menu tidak tersedia atau stok kurang, muncul `ValidationException` dengan pesan *"Stok X tidak mencukupi"*.
3. **Buat nomor antrean**: jumlah pesanan hari ini ditambah 1, diberi nol di depan (`str_pad`), menjadi `A-001`, `A-002`, dan seterusnya. Nomor ini kembali dari awal setiap hari.
4. **Buat kode unik**: `ORD-20261126-001-X7KQ` (tanggal + nomor + 4 huruf acak), supaya kode pesanan tidak bisa ditebak orang lain.
5. **Simpan pesanan** dengan status `menunggu` dan total 0 dulu.
6. **Proses setiap item**:
   - Lauk dicek: harus terhubung dengan menu itu **dan** sedang tersedia. Kalau jumlahnya tidak cocok dengan yang dikirim, pesanan ditolak.
   - Catatan digabung, contoh: `"Lauk: Tempe, Telur | Pedas"`.
   - **Harga = harga menu + total harga lauk, diambil dari database**, bukan dari browser, sehingga tidak bisa dimanipulasi.
   - `DetailPesanan` disimpan dengan `harga_satuan`. Harga saat dipesan ikut tersimpan, jadi kalau harga menu berubah nanti, riwayatnya tetap benar.
   - Stok dikurangi dengan `decrement('stok', jumlah)`.
7. **Update total** pesanan.

### ubahStatus(Pesanan, status)

- Kalau statusnya sama dengan yang lama, tidak ada yang dilakukan.
- Kalau status baru **`dibatalkan`**, **stok setiap menu dikembalikan** (`increment`).
- Semuanya di dalam transaction.

### format(Pesanan, bool $untukStaf)

Mengubah objek Pesanan jadi array untuk React. Nama kolom database dibuat lebih singkat (`kode_pesanan` jadi `kode`), angka desimal diubah ke `float`, waktu ke format ISO, dan **`no_hp` hanya diisi kalau `$untukStaf = true`**.

### PenghasilanService

Mengurus halaman Penghasilan dan penghapusan transaksi lama. Konstanta yang dipakai:

- `RENTANG = ['hari', 'minggu', 'bulan']`: pilihan rentang yang sah.
- `RETENSI_BULAN = 6`: transaksi disimpan selama 6 bulan.
- `STATUS_FINAL = ['selesai', 'dibatalkan']`: status pesanan yang boleh dihapus saat kedaluwarsa.

**`ringkasan($rentang)`**

- Menentukan awal rentang: hari ini, 7 hari terakhir (`subDays(6)`), atau 30 hari terakhir (`subDays(29)`), sampai saat ini.
- Mengambil pesanan berstatus **selesai** di rentang itu, hanya kolom yang diperlukan.
- Menghitung `total`, `jumlah`, dan `rata` (rata-rata per transaksi; bernilai 0 jika belum ada transaksi).
- `grafik`: data per jam (24 batang, dari `perJam()`) untuk rentang hari ini, atau per hari (dari `perHari()`) untuk 7 dan 30 hari. Jam atau hari tanpa transaksi tetap muncul dengan nilai 0.
- `transaksi`: maksimal 100 transaksi terbaru.

**`daftarBulan()`**

- Menyusun daftar bulan ini ditambah 6 bulan sebelumnya, ditambah bulan yang lebih lama jika bulan itu ada di arsip.
- Untuk setiap bulan: label bahasa Indonesia (misalnya "Desember 2026"), total dan jumlah transaksi selesai, status `disimpan`, dan `dihapus_mulai` (tanggal 1 bulan itu ditambah 6 bulan).

**`tandaiSimpan($periode, $simpan)`**

- Dicentang: menambah baris ke tabel `arsip_bulan` (`firstOrCreate`, sehingga tidak dobel).
- Centang dilepas: menghapus baris itu.

**`hapusKedaluwarsa()`**

1. Menentukan batas: saat ini dikurangi 6 bulan.
2. Mencari pesanan selesai/dibatalkan tertua yang lebih lama dari batas. Jika tidak ada, proses berhenti.
3. Memeriksa bulan demi bulan sampai batas. Pesanan di bulan yang **tidak** ada di arsip dihapus; bulan yang dicentang dilewati.
4. Detail pesanan ikut terhapus otomatis lewat foreign key `cascade`.
5. Mengembalikan jumlah pesanan yang dihapus.

Pesanan yang masih aktif (menunggu, diproses, siap) **tidak pernah** dihapus, berapa pun umurnya.

## 11.7 Model: representasi tabel (app/Models)

Semua model memakai:

- `$table`: nama tabel, karena nama tabelnya bahasa Indonesia tunggal (`menu`, bukan `menus`).
- `$fillable`: kolom yang boleh diisi massal lewat `create()`/`update()`, untuk mencegah *mass assignment*.
- `$casts`: konversi tipe otomatis, contohnya `harga` ke `decimal:2`, `tersedia` ke `boolean`, `waktu` ke `datetime`.

| Model | Tabel | Relasi |
|---|---|---|
| `Kategori` | `kategori` | `menus()`: **hasMany** (1 kategori punya banyak menu) |
| `Menu` | `menu` | `kategori()`: **belongsTo**; `lauk()`: **belongsToMany** lewat tabel `menu_lauk`; `detailPesanans()`: **hasMany** |
| `Lauk` | `lauk` | `menus()`: **belongsToMany** (kebalikan dari relasi di Menu) |
| `Pesanan` | `pesanan` | `detailPesanans()`: **hasMany** (1 pesanan punya banyak item) |
| `DetailPesanan` | `detail_pesanan` | `pesanan()` dan `menu()`: **belongsTo** |
| `Admin` | `admin` | Turunan `Authenticatable` supaya bisa dipakai untuk login. `$fillable` termasuk `role`. `$hidden` menyembunyikan password; cast `'password' => 'hashed'` membuat password otomatis di-hash saat disimpan |
| `ArsipBulan` | `arsip_bulan` | Tidak punya relasi. Hanya menyimpan `periode` (format `YYYY-MM`) bulan yang transaksinya disimpan permanen |
| `User` | `users` | Bawaan Breeze, tidak dipakai kantin |

## 11.8 Migration: struktur database (database/migrations)

Migration adalah "resep" pembuatan tabel, dijalankan dengan `php artisan migrate`. Setiap file punya `up()` (buat/ubah) dan `down()` (batalkan).

| File | Isi |
|---|---|
| `0001_..._users/cache/jobs` | Bawaan Laravel: tabel user, session, cache, dan antrean job |
| `create_kategori_table` | `id`, `nama_kategori` |
| `create_menu_table` | `kategori_id` (**foreign key** ke kategori, `cascade`: kategori dihapus, menunya ikut terhapus), `nama`, `deskripsi`, `harga` (decimal 12,2), `foto`, `stok`, `tersedia` |
| `create_pesanan_table` | `kode_pesanan` (**unique**), `nama_pembeli`, `no_hp`, `total`, `metode_bayar`, `status` (default `menunggu`), `waktu` |
| `create_detail_pesanan_table` | `pesanan_id` dan `menu_id` (foreign key), `jumlah`, `harga_satuan`, `catatan` |
| `create_admin_table` | `username` (unique), `password`, `nama`, `remember_token` (untuk fitur "ingat saya") |
| `add_antrean_fields_to_pesanan_table` | **Menambah kolom** ke tabel lama: `nomor_antrean`, `tipe_pesanan`, `jumlah_panggilan`. Migration ini juga mengisi `nomor_antrean` untuk pesanan lama, contohnya karena tabelnya dikembangkan bertahap tanpa menghapus data |
| `create_lauk_table` | Tabel `lauk`, plus tabel **pivot** `menu_lauk` (berisi `menu_id` dan `lauk_id`, dengan *primary key* gabungan supaya pasangan yang sama tidak bisa dobel) |
| `add_role_to_admin_table` | **Menambah kolom** `role` (varchar 20, default `kasir`) ke tabel `admin`. Akun lama dengan username `admin` otomatis diberi peran `admin` |
| `create_arsip_bulan_table` | Tabel `arsip_bulan`: `id`, `periode` (7 karakter, unique, format `YYYY-MM`) |

## 11.9 Seeder: data awal (database/seeders)

Dijalankan dengan `php artisan db:seed`.

- **`DatabaseSeeder`**: memanggil seeder lain secara berurutan (Admin, Kategori, Menu, Lauk, Pesanan). Urutannya penting karena menu butuh kategori, dan lauk butuh menu.
- **`AdminSeeder`**: membuat 2 akun staf, yaitu `admin` (peran **admin**) dan `kasir` (peran **kasir**), dengan password di-hash (`Hash::make`). `updateOrCreate` membuat seeder aman dijalankan berkali-kali tanpa data dobel.
- **`KategoriSeeder`**: kategori Makanan, Minuman, dan Es Krim (`firstOrCreate`).
- **`MenuSeeder`**: 34 menu dengan harga dan stok, masing-masing dihubungkan ke kategorinya.
- **`LaukSeeder`**: 6 lauk (Tempe, Tahu, Sayur, Sambal, Krupuk, Telur), lalu otomatis dipasang ke semua menu yang namanya diawali **"Nasi "** (`syncWithoutDetaching`).
- **`PesananSeeder`**: 3 contoh pesanan. **Ada bug di sini:** nama menu yang dipakai (misalnya "Nasi Goreng Spesial", "Jus Alpukat") **tidak ada di MenuSeeder**, jadi detailnya dilewati dan ketiga pesanan contoh punya **total Rp0 tanpa item**. Selain itu kolom `nomor_antrean` tidak diisi, sehingga tampilan antrean memakai kode pesanan sebagai gantinya. Sebaiknya diperbaiki sebelum demo.

## 11.10 Config (config/)

### config/auth.php

Bagian yang diubah untuk kantin:

- **Guard `admin`** dengan driver `session` dan provider `admins`.
- **Provider `admins`** memakai model `Admin`.

Dengan begitu ada **dua sistem login terpisah**: `web` (tabel `users`) dan `admin` (tabel `admin`). Karena itu kode memakai `Auth::guard('admin')`, middleware `auth:admin`, dan `$request->user('admin')`.

File config lain (database, session, filesystems, dan seterusnya) masih bawaan Laravel. Isinya dibaca dari `.env`.

## 11.11 View Blade (resources/views/app.blade.php)

Satu-satunya file Blade. Isinya kerangka HTML (`<head>`, `@vite` untuk memuat CSS/JS, `@routes` dari Ziggy agar fungsi `route()` bisa dipakai di React, dan `@inertia` sebagai wadah halaman React). Semua halaman lainnya dibuat dengan React di `resources/js/Pages`.

## 11.12 Tests (tests/)

Semua test yang ada adalah **bawaan Breeze** (login, register, reset password, profil). **Belum ada test untuk fitur kantin** seperti pembuatan pesanan, pengurangan stok, atau perubahan status.

## 11.13 Ringkasan alur satu request

Contoh saat pembeli menekan tombol "Pesan":

```
POST /pesanan
  → bootstrap/app.php        (aplikasi dimulai)
  → routes/web.php           (cocok dengan route pesanan.store)
  → throttle:20,1            (cek batas request)
  → HandleInertiaRequests    (siapkan data bersama)
  → PesananRequest           (validasi input; gagal = kembali ke form + error)
  → PesananController@store
  → PesananService@buat      (transaction, lock, cek stok, hitung harga, simpan)
  → Model Pesanan/DetailPesanan/Menu → tabel database
  → redirect ke /antrean?kode=...
  → AntreanController@index → Inertia::render('Kantin/Antrean') → halaman React
```

Yang perlu diingat saat presentasi: **file bawaan Breeze** (`Auth/*`, `ProfileController`, `User`, `/dashboard`, dan test-testnya) masih ada di project tapi tidak dipakai fitur kantin. `KategoriRequest`, route `panggil`, dan library Midtrans juga sudah ada di kode tapi belum dipakai. Kalau ditanya penguji, jawab saja bahwa bagian-bagian itu disiapkan untuk pengembangan berikutnya.

# 12. Penjelasan Kode Frontend

Bab ini menjelaskan frontend website Kantin, disusun dari kode di `resources/js`, `resources/css`, dan file konfigurasinya.

## 12.1 Teknologi yang dipakai dan alasannya

| Teknologi | Fungsi | Alasan dipilih |
|---|---|---|
| **React 18** | Library untuk membangun tampilan dari komponen | Tampilan bisa dipecah jadi bagian kecil yang dipakai ulang (kartu menu, tombol jumlah, popup). Saat data berubah, misalnya isi keranjang, React hanya memperbarui bagian yang berubah tanpa memuat ulang halaman. |
| **Inertia.js 2** | Penghubung Laravel dan React | Tidak perlu membuat REST API dan sistem routing terpisah di React. Controller Laravel langsung mengirim data ke halaman React dengan `Inertia::render()`. Hasilnya terasa seperti aplikasi satu halaman (SPA) tanpa kerumitan SPA penuh. Validasi, session, dan login tetap ditangani Laravel. |
| **Tailwind CSS 3** | Styling | CSS ditulis langsung sebagai class di elemen (`rounded-xl bg-brand-600 ...`), jadi tidak perlu banyak file CSS. Tampilan konsisten, ukuran file kecil (class yang tidak dipakai otomatis dibuang saat build), dan mudah dibuat responsif dengan awalan `sm:`, `md:`, `lg:`. |
| **@tailwindcss/forms** | Plugin Tailwind | Menyeragamkan tampilan input, select, dan checkbox di semua browser. |
| **Vite** | Build tool dan dev server | Sangat cepat. Saat development, perubahan kode langsung terlihat tanpa refresh (*Hot Module Replacement*). Saat produksi, kode diringkas dan dipecah per halaman. |
| **Ziggy** | Fungsi `route()` di JavaScript | React bisa memakai nama route Laravel (`route('keranjang')`) alih-alih menulis URL manual. Kalau URL diubah di `web.php`, frontend tidak perlu ikut diubah. |
| **PostCSS + Autoprefixer** | Pengolah CSS | Menambahkan prefix browser lama secara otomatis. |
| **Font Figtree** (fonts.bunny.net) | Huruf | Font modern dan mudah dibaca. Bunny Fonts dipakai sebagai alternatif Google Fonts yang lebih ramah privasi. |

**Kenapa tidak memakai Blade saja?** Blade memuat ulang seluruh halaman setiap kali ada aksi. Website kantin butuh banyak interaksi langsung: keranjang yang langsung berubah, popup pilih lauk, filter menu tanpa loading, dan antrean yang memperbarui diri. React jauh lebih cocok untuk itu.

**Kenapa tidak React murni dengan API?** Kami perlu membuat API, mengurus token login, CORS, dan routing di dua tempat. Inertia menghilangkan semua itu.

## 12.2 Bagaimana halaman web terbentuk

Ada dua skenario.

### A. Kunjungan pertama (buka URL di browser)

```
Browser membuka "/"
  → Laravel: routes/web.php → MenuController@index
  → Inertia::render('Kantin/Menu', [data kategori & menu])
  → Laravel mengirim resources/views/app.blade.php (kerangka HTML)
       ├─ script kecil: cek tema gelap & ukuran font dari localStorage
       ├─ @routes        → daftar route Ziggy
       ├─ @vite(...)     → memuat app.jsx + file halaman Menu.jsx
       └─ @inertia       → <div id="app" data-page="{...data JSON...}">
  → Browser menjalankan resources/js/app.jsx
  → createInertiaApp() membaca data-page, mencari file Pages/Kantin/Menu.jsx
  → React merender komponen Menu dengan data dari Laravel
  → Halaman tampil
```

### B. Pindah halaman atau kirim form (setelah halaman pertama)

```
User klik <Link href="/keranjang">
  → Inertia mencegat klik (tidak reload halaman)
  → Mengirim request AJAX dengan header X-Inertia
  → Laravel menjalankan controller seperti biasa, tapi mengirim JSON saja
  → Inertia mengganti komponen halaman di React
  → Muncul progress bar hijau tipis di atas layar (warna #4A8463)
```

Jadi **HTML lengkap hanya dikirim sekali**. Setelah itu yang bolak-balik hanya data JSON, sehingga perpindahan halaman terasa instan.

### File-file penting

**resources/views/app.blade.php**

Kerangka HTML. Ada satu script kecil di `<head>` yang membaca `localStorage` **sebelum halaman digambar**, untuk memasang mode gelap dan ukuran font. Tujuannya supaya tidak ada "kedipan putih" saat halaman dibuka dalam mode gelap.

**resources/js/app.jsx**

Titik masuk React:

- `createInertiaApp()` menyalakan Inertia.
- `resolve`: mencari file halaman berdasarkan nama dari Laravel. `import.meta.glob('./Pages/**/*.jsx')` membuat setiap halaman jadi file terpisah (*code splitting*), sehingga halaman Dapur tidak ikut terunduh oleh pembeli.
- `title`: judul tab browser, misalnya "Menu - KantinAdifah".
- `progress`: pengaturan progress bar saat pindah halaman.

**vite.config.js**

Plugin `laravel` (menghubungkan Vite dengan Laravel, dan otomatis refresh saat file Blade berubah) dan plugin `react` (mendukung JSX).

**tailwind.config.js**

- `content`: file yang dipindai untuk mencari class Tailwind yang dipakai.
- `colors.brand`: warna hijau khas kantin (50 sampai 900) yang diambil dari **CSS variable**, sehingga bisa diganti otomatis untuk mode gelap.
- `keyframes` dan `animation`: semua animasi kustom (dijelaskan di bagian 12.5).

**resources/css/app.css**

- `@tailwind base/components/utilities`: memasukkan Tailwind.
- `:root { --brand-500: 74 132 99; ... }`: palet warna mode terang.
- `.dark { ... }`: palet warna mode gelap. Karena Tailwind membaca warna dari variable, **cukup mengganti variable-nya** dan seluruh website ikut berubah warna.
- `html[data-fs='besar'] { font-size: 18px }`: fitur ukuran teks. Semua ukuran Tailwind memakai satuan `rem` (relatif terhadap font root), jadi cukup mengubah satu nilai dan **semua teks, jarak, dan tombol ikut membesar**.

## 12.3 Struktur folder frontend

```
resources/js/
├── app.jsx                  → titik masuk
├── bootstrap.js             → kosong (Inertia sudah mengurus HTTP)
├── Layouts/
│   └── KantinLayout.jsx     → kerangka halaman pembeli & dapur
├── Pages/Kantin/            → satu file = satu halaman
│   ├── Menu.jsx
│   ├── Keranjang.jsx
│   ├── Antrean.jsx
│   ├── Dapur.jsx
│   ├── Kelola.jsx
│   ├── Penghasilan.jsx
│   └── Login.jsx
├── Components/Kantin/
│   └── Icon.jsx             → kumpulan ikon SVG
└── lib/
    ├── cart.jsx             → logika keranjang
    └── format.js            → format rupiah, waktu, label status
```

File lain di `Components/`, `Layouts/AuthenticatedLayout`, `GuestLayout`, `Pages/Auth`, `Pages/Profile`, `Dashboard.jsx`, dan `Welcome.jsx` adalah **bawaan Laravel Breeze** dan tidak dipakai fitur kantin.

## 12.4 Penjelasan setiap file

### Layouts/KantinLayout.jsx: kerangka semua halaman

Setiap halaman memasang layout dengan pola:

```
Menu.layout = (page) => <KantinLayout>{page}</KantinLayout>;
```

Ini disebut **persistent layout**: saat pindah halaman, layout **tidak dibuat ulang**. Header, keranjang, dan toast tetap hidup, dan hanya isi halamannya yang berganti.

Isinya:

- **`CartProvider`** membungkus semuanya, supaya data keranjang bisa diakses dari halaman mana pun.
- **Header sticky** berisi logo, navigasi (Menu, Keranjang, Antrean), dan tombol keranjang yang menampilkan total harga. Efek kaca buram dibuat dengan `bg-white/85 backdrop-blur`.
- **Navigasi bawah** khusus HP (`md:hidden`), gaya aplikasi mobile, dengan `safe-area-inset-bottom` agar tidak tertutup garis bawah iPhone.
- **`Badge`**: bulatan angka jumlah item di ikon keranjang.
- **`Tampilan`**: dua tombol, yaitu **ukuran teks** (Normal, Besar, Sangat besar) dan **mode gelap/terang**. Pilihan disimpan di localStorage.
- **`Toaster` dan fungsi `toast()`**: notifikasi kecil di atas layar ("Menu tersimpan", "Gagal..."). Toast memakai **CustomEvent** (`window.dispatchEvent('kantin:toast')`), jadi bisa dipanggil dari halaman mana saja tanpa mengoper data antar-komponen. Maksimal 3 toast tampil, dan setiap toast hilang sendiri setelah 2,6 detik.

### lib/cart.jsx: otak keranjang

Memakai **React Context** (`createContext`/`useContext`), yaitu penyimpanan data global yang bisa diakses semua komponen.

- `items`: daftar item (menu_id, nama, harga, stok, jumlah, catatan, lauk).
- Disimpan ke **localStorage** (`kantin.cart.v1`), jadi keranjang tidak hilang kalau browser ditutup. Flag `ready` mencegah keranjang tertimpa data kosong saat pertama kali dimuat.
- Fungsi yang tersedia: `add()` (tambah, atau naikkan jumlah kalau sudah ada), `setQty()` (ubah jumlah, dibatasi stok, item dengan jumlah 0 otomatis dihapus), `remove()`, `setNote()`, dan `clear()`.
- `count` dan `total` dihitung otomatis. `hargaSatuan()` = harga menu + harga lauk.
- `useMemo` membuat semua fungsi ini hanya dibuat ulang saat `items` berubah, demi performa.

### lib/format.js: helper tampilan

- `rupiah(15000)` menghasilkan `"Rp 15.000"`, memakai `Intl.NumberFormat('id-ID')`.
- `sejak(waktu)` menghasilkan "Baru saja", "5 mnt lalu", atau "1 jam lalu".
- `useNow()`: *custom hook* yang memperbarui waktu setiap 30 detik, sehingga teks "5 mnt lalu" berubah sendiri.
- `STATUS`, `TIPE`, `METODE`: label bahasa Indonesia dan warna badge untuk setiap status, contohnya `diproses` jadi "Sedang dimasak" dengan warna biru.

### Components/Kantin/Icon.jsx: ikon

Kumpulan **ikon SVG buatan sendiri** (search, plus, minus, trash, check, bag, receipt, bell, kitchen, logout, dan lainnya), dipanggil dengan `<Icon name="bag" />`. Website ini sengaja **tidak memakai emoji** (bentuknya berbeda di setiap HP dan terlihat kurang profesional) dan tidak memakai library ikon (supaya ringan). Warna ikon mengikuti warna teks (`currentColor`).

### Pages/Kantin/Menu.jsx

- **Hero banner**: kotak hijau bergradasi bertuliskan "Mau makan apa hari ini?", dengan lingkaran dekorasi yang melayang dan titik "Dapur buka" yang berkedip.
- **Pencarian, filter kategori (chip), pengurutan** (abjad atau harga, naik atau turun), dan opsi "hanya yang tersedia". Semua **difilter di browser** dengan `useMemo`, tanpa request ke server, sehingga hasilnya instan.
- **`MenuCard`**: kartu menu berisi foto, nama, harga, badge "Stok menipis" (stok 5 atau kurang), dan "Habis". Foto memakai `loading="lazy"` (baru dimuat saat terlihat di layar) dan menampilkan kotak abu berkedip selama foto belum siap (*skeleton loading*).
- **`Stepper`**: tombol minus/plus untuk jumlah. Tombol plus nonaktif saat jumlah sudah mencapai stok.
- **`LaukSheet`**: popup pilih lauk tambahan, dengan total harga yang langsung berubah.
- **`FotoPopup`**: klik foto untuk melihat versi besar. Bisa ditutup dengan tombol Esc.
- **`CartBar`**: bar keranjang mengambang di bawah layar HP, muncul saat ada item.
- Popup memakai **`createPortal`**, yaitu dirender langsung ke `document.body` supaya tidak terpotong oleh elemen induknya.

### Pages/Kantin/Keranjang.jsx

- Daftar item dengan pengubah jumlah, catatan per item, dan tombol hapus.
- Saran minuman dari server.
- Form pembeli memakai **`useForm`** dari Inertia, yang otomatis mengurus data form, status loading (`processing`), dan pesan error dari validasi Laravel.
- Alurnya: klik "Pesan", muncul **popup konfirmasi** (`Konfirmasi`) berisi ringkasan, lalu klik kirim.
- `form.transform()` mengubah data keranjang menjadi format yang diminta `PesananRequest` di Laravel (`items[].menu_id`, `jumlah`, `catatan`, `lauk_ids`).
- Kalau berhasil, flag `kantin.pesananBaru` ditulis ke **sessionStorage** dan keranjang dikosongkan. Flag ini yang memicu animasi sukses di halaman Antrean. Kalau gagal, popup ditutup dan muncul toast error.

### Pages/Kantin/Antrean.jsx

- **`usePoll(5000, { only: [...] })`**: setiap 5 detik Inertia meminta data terbaru ke server, tapi **hanya props `pesanan`, `aktif`, dan `pesanans`** (*partial reload*), sehingga ringan.
- **`Tiket`**: nomor antrean besar plus rincian pesanan.
- **`Progress`**: langkah Diterima, Dimasak, lalu Siap. Garis penghubungnya terisi perlahan, dan langkah yang sedang aktif membesar dan berpendar.
- **`Papan`**: papan antrean semua pesanan aktif, dikelompokkan per status.
- **`DaftarPesanan`**: daftar pesanan aktif lainnya.
- **Form lacak**: cari pesanan berdasarkan kode pesanan atau nomor antrean hari ini (kolomnya masih bertuliskan "Kode pesanan"). Kode pesanan terakhir disimpan di localStorage, sehingga ada tombol "Lihat pesanan terakhirku".
- **`Sukses`**: layar perayaan berisi **confetti** dan tanda centang, muncul sekali setelah memesan.

### Pages/Kantin/Dapur.jsx

- Juga memakai **polling 5 detik** (`only: ['pesanans', 'stats']`).
- Kartu statistik: pesanan menunggu, selesai hari ini, dan omzet.
- Kolom per status, pencarian nomor atau nama, dan waktu relatif ("3 mnt lalu").
- Tombol ubah status memakai `router.patch(...)` dengan:
  - `preserveScroll: true`: posisi scroll tidak lompat ke atas.
  - `only: [...]`: hanya data pesanan yang diambil ulang.
  - `onSuccess`: toast "Pesanan A-003 siap diambil".
- Tombol Tolak meminta konfirmasi `window.confirm()` dulu.
- Nama admin diambil dari `usePage().props.auth.admin`, yaitu data bersama dari middleware `HandleInertiaRequests`.
- Tombol **Kelola menu** hanya muncul untuk staf berperan admin (`admin?.role === 'admin'`).
- Kartu **Omzet hari ini** berupa link yang membuka halaman Penghasilan.

### Pages/Kantin/Kelola.jsx

- **`Dialog`**: popup form buatan sendiri, dengan animasi naik dari bawah.
- **`FormMenu`**: memakai `useForm` dengan **`forceFormData: true`**, karena form ini mengirim **file foto** (harus `multipart/form-data`). Preview foto langsung tampil dengan `URL.createObjectURL(file)` sebelum diunggah.
- Centang lauk yang berlaku untuk menu tersebut.
- Dua tab: **Menu** dan **Lauk**, masing-masing dengan jumlah datanya.
- Saat **mengedit** menu, form dikirim dengan `POST` ditambah `_method: 'put'` (*method spoofing*), karena PHP tidak membaca file upload dari request `PUT`. Laravel membaca `_method` dan memperlakukan request itu sebagai `PUT`.
- Tombol hapus **tidak ditampilkan** untuk menu yang sudah pernah dipesan.
- Tombol aktif/nonaktif (`router.patch`) dan hapus (`router.delete`), keduanya dengan `preserveScroll`.
- Toast untuk setiap hasil aksi.

### Pages/Kantin/Penghasilan.jsx

- **Pilihan rentang** (Hari ini, 7 hari, 30 hari) berupa `Link` Inertia dengan `only: ['rentang', 'ringkasan']`, `preserveState`, dan `preserveScroll`, jadi hanya data ringkasan yang diambil ulang dan posisi halaman tidak berubah.
- **Kartu statistik**: total penghasilan, jumlah transaksi selesai, dan rata-rata per transaksi.
- **`Grafik`**: grafik batang buatan sendiri **tanpa library chart**. Setiap batang adalah `div` yang tingginya persentase dari nilai tertinggi. Arahkan mouse atau fokus keyboard ke batang untuk melihat jam/hari, total, dan jumlah transaksi. Label sumbu otomatis dikurangi jika batangnya banyak (30 hari). Jika belum ada transaksi, muncul kotak bertuliskan "Belum ada transaksi selesai di rentang ini".
- **Daftar transaksi**: tabel waktu, nomor pesanan, nama, metode bayar (disembunyikan di layar HP), dan total.
- **`Arsip`**: daftar bulan dengan kotak centang. Bulan ini ditonjolkan paling atas beserta tanggal mulai terhapusnya. Mencentang atau melepas centang mengirim `router.post` ke `penghasilan.simpan` dengan `only: ['bulan']`, lalu menampilkan toast.
- Tanggal dan jam ditampilkan dalam format Indonesia dengan `toLocaleString('id-ID')`.

### Pages/Kantin/Login.jsx

Form login staf memakai `useForm`. Pesan error "Username atau password salah" dari Laravel langsung muncul di bawah input.

## 12.5 Animasi

Semua animasi dibuat dengan **CSS murni** (keyframes di `tailwind.config.js`) dan **transisi Tailwind**, **tanpa library animasi** seperti Framer Motion. Alasannya:

1. **Ringan**: tidak ada tambahan ukuran file JavaScript.
2. **Mulus**: animasinya hanya memakai `transform` dan `opacity`, yang dikerjakan oleh GPU, sehingga tidak patah-patah walaupun di HP murah.
3. **Mudah dipakai**: cukup menambah class seperti `animate-fade-up`.

### Daftar animasi kustom

| Nama | Efek | Dipakai di |
|---|---|---|
| `fade-up` | Muncul dari bawah sambil memudar masuk (0,45 detik) | Kartu menu, teks hero, teks layar sukses |
| `fade-in` | Memudar masuk dengan gerakan kecil | **Transisi setiap pindah halaman** dan latar layar sukses |
| `slide-up` | Naik dari bawah | Popup Dialog di Kelola, CartBar mengambang |
| `pop` | Membesar sebentar lalu kembali (0,6×, 1,25×, 1×) | Angka jumlah di Stepper, badge keranjang, total harga lauk |
| `float` | Naik-turun pelan terus-menerus (5 detik) | Lingkaran dekorasi di hero banner |
| `glow` | Cincin cahaya yang berdenyut | Langkah aktif di progress antrean |
| `toast` | Masuk, diam, lalu keluar dalam satu siklus 2,6 detik | Notifikasi toast |
| `check-in` | Lingkaran muncul dengan efek memantul | Lingkaran centang di layar sukses |
| `confetti` | Jatuh dari atas sambil berputar 720° | Potongan confetti di layar sukses |
| `gambar-centang` (di app.css) | Garis centang "tergambar" perlahan | Ikon centang di layar sukses |
| `animate-pulse` (bawaan Tailwind) | Berkedip pelan | Skeleton foto, titik "Dapur buka" |

### Teknik yang dipakai

**1. Animasi berurutan (stagger)**

Kartu menu muncul satu per satu, bukan sekaligus:

```
style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
```

Setiap kartu ditunda 40 ms dari kartu sebelumnya. Delay dibatasi sampai kartu ke-12 supaya kartu paling bawah tidak menunggu terlalu lama.

**2. Memicu ulang animasi dengan key**

```
<span key={value} className="animate-pop">{value}</span>
```

Setiap kali angka berubah, `key` ikut berubah, sehingga React membuat elemen baru dan animasi `pop` diputar ulang. Teknik yang sama dipakai di badge keranjang, total harga, dan **transisi halaman** di layout (`key={url}` dengan `animate-fade-in`).

**3. Animasi masuk dan keluar popup**

```
useEffect(() => { requestAnimationFrame(() => setTampil(true)); }, []);
const tutup = (aksi) => { setTampil(false); setTimeout(aksi, 200); };
```

Popup dirender dalam keadaan tersembunyi (`opacity-0 scale-90`), lalu pada frame berikutnya diubah menjadi `opacity-100 scale-100`, sehingga CSS `transition` menganimasikannya. Saat ditutup, animasi keluar diputar dulu selama 200 ms, baru popup dihapus.

**4. Layar sukses dengan confetti**

- 48 potongan confetti dibuat dengan posisi, warna, ukuran, bentuk (bulat atau kotak), delay, dan durasi **acak**. Nilainya disimpan dengan `useMemo` supaya tidak berubah setiap render.
- Urutan kemunculan diatur dengan `animation-delay`: lingkaran centang, lalu garis centang tergambar (0,35 detik), judul (0,3 detik), nomor antrean (0,5 detik), dan tombol (0,7 detik).
- Garis centang "tergambar" dengan teknik **`stroke-dasharray`/`stroke-dashoffset`**: garis SVG awalnya disembunyikan dengan offset 24, lalu dianimasikan ke 0.

**5. Progress antrean**

Garis penghubung memakai `transition-all duration-700` dari `w-0` ke `w-full`, sehingga saat status berubah lewat polling, **garis terisi perlahan**. Lingkaran langkah aktif memakai `scale-110` dan `animate-glow`.

**6. Mikro-interaksi**

- `hover:-translate-y-1 hover:shadow-xl`: kartu sedikit terangkat saat disorot mouse.
- `active:scale-95` / `active:scale-90`: tombol terasa "ditekan" saat diklik atau disentuh.

**7. Aksesibilitas gerakan**

Confetti memakai `motion-reduce:hidden`, sehingga **disembunyikan untuk pengguna yang mengaktifkan "kurangi gerakan"** di pengaturan HP atau komputer mereka (misalnya karena mudah pusing).

## 12.6 Fitur pendukung lain

- **Responsif**: layout menyesuaikan ukuran layar dengan breakpoint Tailwind. Di HP ada navigasi bawah dan CartBar; di desktop navigasinya pindah ke header.
- **Mode gelap**: otomatis mengikuti pengaturan sistem (`prefers-color-scheme`), dan bisa diganti manual.
- **Ukuran teks**: tiga tingkat, membantu pengguna yang penglihatannya kurang.
- **Aksesibilitas**: atribut `aria-label` di tombol ikon, `role="dialog"` dan `aria-modal` di popup, `aria-live` di toast (dibacakan *screen reader*), dan popup bisa ditutup dengan tombol Esc.
- **Penyimpanan di browser**:
  - `localStorage`: isi keranjang, tema, ukuran font, kode pesanan terakhir.
  - `sessionStorage`: penanda "baru saja memesan" untuk memicu layar sukses. Data ini hilang saat tab ditutup, jadi confetti tidak muncul lagi saat halaman dibuka ulang.
- **Semua `localStorage` dibungkus `try/catch`**, sehingga website tetap berjalan walaupun browser memblokir penyimpanan (misalnya mode privat).

## 12.7 Ringkasan untuk presentasi

> "Frontend dibangun dengan **React** untuk tampilan yang interaktif dan **Tailwind CSS** untuk styling yang konsisten dan responsif. Keduanya dihubungkan ke Laravel lewat **Inertia.js**, jadi kami tidak perlu membuat API terpisah, tapi website tetap terasa seperti aplikasi: pindah halaman tanpa reload, dan antrean memperbarui diri setiap 5 detik.
>
> Keranjang disimpan di browser dengan React Context dan localStorage. Animasi dibuat dengan **CSS murni tanpa library** supaya ringan dan mulus di HP, mulai dari kartu menu yang muncul berurutan, angka yang 'meloncat' saat berubah, progress antrean yang terisi perlahan, sampai layar confetti saat pesanan berhasil. Kami juga menambahkan **mode gelap**, **pengaturan ukuran teks**, dan dukungan aksesibilitas."

## 12.8 Catatan kecil

`package.json` memuat `@tailwindcss/vite` versi 4, tapi yang benar-benar dipakai adalah **Tailwind 3** lewat PostCSS (`postcss.config.js`). Paket v4 tersebut tidak terpasang di `vite.config.js`. Kalau ditanya versi Tailwind, jawab **versi 3**. Library `@headlessui/react` juga hanya dipakai oleh komponen bawaan Breeze, bukan halaman kantin.

# 13. Panduan Pengguna

## 13.1 Pembeli: memesan makanan

1. Buka halaman utama website.
2. Cari menu dengan kolom pencarian, atau pilih kategori (Makanan, Minuman, Es Krim).
3. Tekan tombol tambah pada menu. Jika menu punya lauk tambahan, pilih lauknya lalu tekan "Tambah ke keranjang".
4. Atur jumlah dengan tombol minus dan plus. Jumlah tidak bisa melebihi stok.
5. Buka **Keranjang** (ikon tas di atas, atau bar hijau di bawah layar HP).
6. Tambahkan catatan per item jika perlu, misalnya "tidak pedas".
7. Isi nama, nomor HP (opsional), pilih **Makan di tempat** atau **Bungkus**, dan pilih metode bayar.
8. Tekan tombol pesan, periksa ringkasan, lalu konfirmasi.
9. Layar sukses menampilkan **nomor antrean**. Simpan nomor ini.

## 13.2 Pembeli: memantau pesanan

1. Setelah memesan, halaman **Antrean** terbuka otomatis.
2. Status pesanan diperbarui sendiri setiap 5 detik: Diterima → Dimasak → Siap.
3. Saat status menjadi **Siap**, ambil pesanan di counter.
4. Jika halaman tertutup, buka menu **Antrean** lalu tekan "Lihat pesanan terakhirku", atau masukkan kode pesanan atau nomor antrean hari ini (misalnya A-007 atau cukup 7) di kolom lacak.

## 13.3 Staf: login dan logout

1. Buka `/dapur/masuk`.
2. Masukkan username dan password, lalu tekan masuk.
3. Untuk keluar, tekan tombol **Keluar** di dashboard dapur.

## 13.4 Staf: memproses pesanan

1. Dashboard dapur menampilkan pesanan aktif dalam tiga kolom: Menunggu, Diproses, Siap diambil. Halaman ini diperbarui sendiri setiap 5 detik.
2. Pada pesanan **Menunggu**, tekan **Terima** untuk mulai memasak, atau **Tolak** untuk membatalkan (akan diminta konfirmasi; stok dikembalikan).
3. Setelah selesai dimasak, tekan **Tandai siap diambil**. Layar pembeli akan berubah menjadi "Siap".
4. Setelah pembeli mengambil pesanan, tekan **Selesai**. Pesanan masuk ke statistik hari ini.
5. Gunakan kolom pencarian untuk mencari pesanan berdasarkan nomor antrean atau nama pembeli.
6. Klik kartu **Omzet hari ini** untuk membuka halaman Penghasilan.

## 13.5 Staf: mengelola menu

1. Dari dashboard dapur, tekan **Kelola menu**. Tombol ini hanya muncul untuk akun berperan **admin**.
2. **Menambah menu:** tekan tombol tambah, isi kategori, nama, deskripsi, harga, stok, status tersedia, foto (opsional, maks. 2 MB), dan centang lauk yang berlaku. Tekan simpan.
3. **Mengedit menu:** pilih menu, ubah datanya, lalu simpan. Foto bisa diganti atau dihapus.
4. **Menonaktifkan menu:** tekan tombol aktif/nonaktif. Menu nonaktif tetap tampil tetapi tidak bisa dipesan.
5. **Menghapus menu:** hanya bisa untuk menu yang belum pernah dipesan.
6. **Mengisi ulang stok:** edit menu lalu ubah angka stok.

## 13.6 Staf: mengelola lauk

1. Di halaman Kelola, buka bagian lauk.
2. Tambah lauk dengan nama, harga tambahan, dan status tersedia.
3. Edit atau hapus lauk sesuai kebutuhan. Lauk yang dihapus otomatis terlepas dari semua menu.

## 13.7 Staf: melihat penghasilan

1. Di dashboard dapur, klik kartu **Omzet hari ini**.
2. Pilih rentang: **Hari ini**, **7 hari**, atau **30 hari**.
3. Lihat total penghasilan, jumlah transaksi, dan rata-rata per transaksi.
4. Arahkan mouse ke batang grafik untuk melihat penghasilan per jam (hari ini) atau per hari (7 dan 30 hari).
5. Gulir ke bawah untuk melihat daftar transaksi.
6. Tekan tombol panah di kiri judul untuk kembali ke dapur.

## 13.8 Staf: menyimpan transaksi bulan tertentu

1. Di halaman Penghasilan, lihat panel **Penyimpanan transaksi**.
2. Setiap bulan menampilkan total, jumlah transaksi, dan tanggal mulai terhapus.
3. Centang bulan yang transaksinya ingin disimpan permanen. Muncul notifikasi "Transaksi ... disimpan permanen".
4. Lepas centang jika bulan itu boleh dihapus otomatis kembali.

# 14. Keterbatasan dan Pengembangan Lanjutan

## 14.1 Keterbatasan saat ini

| No | Keterbatasan | Dampak |
|---|---|---|
| 1 | Pembayaran belum terintegrasi. Library Midtrans terpasang tetapi belum dipakai | Pilihan Transfer/QRIS hanya dicatat, pembayaran tetap dicek manual |
| 2 | Timezone aplikasi masih `UTC` di `config/app.php` | Nomor antrean, statistik "hari ini", dan grafik penghasilan berganti hari pukul 07.00 WIB, bukan tengah malam. Jadwal hapus transaksi pukul 01.00 berjalan pukul 08.00 WIB |
| 3 | Route `dapur.panggil` belum punya tombol di halaman Dapur | Fitur panggil ulang belum bisa dipakai |
| 4 | Belum ada halaman kelola kategori (`KategoriRequest` sudah ada tetapi belum dipakai) | Kategori hanya bisa ditambah lewat seeder atau database |
| 5 | `PesananSeeder` memakai nama menu yang tidak ada di `MenuSeeder` dan tidak mengisi `nomor_antrean` | 3 pesanan contoh punya total Rp0 tanpa item |
| 6 | Pembaruan data memakai polling 5 detik | Ada jeda hingga 5 detik; beban server naik jika pengguna sangat banyak |
| 7 | Belum ada test otomatis untuk fitur kantin | Perubahan kode perlu diuji manual |
| 8 | File bawaan Breeze (login user, profil, dashboard) masih ada | Tidak berdampak ke fitur, hanya menambah kode yang tidak terpakai |
| 9 | Penghapusan transaksi lama butuh scheduler yang menyala | Jika scheduler tidak dijalankan, data tidak pernah terhapus |
| 10 | Transaksi yang terhapus otomatis tidak bisa dikembalikan | Bulan yang ingin disimpan harus dicentang sebelum masa simpannya habis |
| 11 | Peran staf hanya bisa diubah lewat database atau seeder | Belum ada halaman kelola akun dan peran |
| 12 | Kolom lacak di halaman Antrean masih bertuliskan "Kode pesanan" | Pembeli mungkin tidak tahu bahwa nomor antrean juga bisa dipakai |

## 14.2 Saran pengembangan

- Integrasi pembayaran online (Midtrans) dengan konfirmasi otomatis.
- Notifikasi real-time memakai WebSocket (Laravel Reverb) sebagai pengganti polling.
- Tombol panggil ulang dengan suara di layar antrean.
- Halaman kelola kategori dan kelola akun staf, termasuk mengganti peran admin/kasir.
- Ekspor laporan penghasilan ke Excel atau PDF, dan laporan menu terlaris.
- Pengaturan timezone `Asia/Jakarta`.
- Test otomatis untuk pembuatan pesanan, stok, dan perubahan status.

# 15. Pemecahan Masalah

| Masalah | Penyebab | Solusi |
|---|---|---|
| Foto menu tidak tampil | Link `public/storage` belum dibuat | Jalankan `php artisan storage:link` |
| Error "Vite manifest not found" | Aset frontend belum dibuild atau Vite belum jalan | Jalankan `npm run dev` (development) atau `npm run build` (produksi) |
| Tampilan tidak berubah setelah kode diubah | Cache Laravel atau aset lama | Jalankan `php artisan optimize:clear`, lalu `npm run build` |
| Error 419 "Page Expired" | Session atau token CSRF kedaluwarsa | Muat ulang halaman, lalu coba lagi |
| Error 429 "Too Many Requests" | Melewati batas request (pesanan 20/menit, login 10/menit) | Tunggu satu menit |
| Tidak bisa login dapur | Akun belum dibuat | Jalankan `php artisan db:seed --class=AdminSeeder` |
| Error koneksi database | Pengaturan `DB_*` di `.env` salah atau MySQL belum menyala | Periksa `.env`, pastikan MySQL di Laragon berjalan |
| Pesanan ditolak "Stok tidak mencukupi" | Stok menu habis | Staf menambah stok lewat halaman Kelola |
| Nomor antrean mulai dari A-001 di pagi hari, bukan tengah malam | Timezone masih UTC | Lihat bagian 14.1 nomor 2 |
| Kasir mendapat error 403 saat membuka Kelola menu | Halaman itu khusus admin | Login dengan akun berperan admin, atau ubah kolom `role` akun di tabel `admin` |
| Transaksi lama tidak pernah terhapus | Scheduler tidak berjalan | Jalankan `php artisan schedule:work`, atau jadwalkan `php artisan schedule:run` setiap menit. Bisa juga manual: `php artisan kantin:hapus-transaksi-lama` |
| Error kolom `role` atau tabel `arsip_bulan` tidak ditemukan | Migration baru belum dijalankan | Jalankan `php artisan migrate` |
| Grafik penghasilan kosong | Belum ada pesanan berstatus selesai di rentang itu | Selesaikan pesanan di dashboard dapur, atau pilih rentang lain |
| Keranjang berisi menu lama | Keranjang tersimpan di browser | Hapus item di keranjang, atau bersihkan data situs di browser |

# 16. Perintah yang Sering Dipakai

| Perintah | Fungsi |
|---|---|
| `composer dev` | Menjalankan server Laravel, queue worker, dan Vite sekaligus |
| `php artisan serve` | Menjalankan server Laravel saja |
| `npm run dev` | Menjalankan Vite (development) |
| `npm run build` | Build aset untuk produksi |
| `php artisan migrate --seed` | Membuat tabel dan mengisi data awal |
| `php artisan migrate:fresh --seed` | **Menghapus semua tabel**, lalu membuat ulang dan mengisi data awal |
| `php artisan db:seed --class=NamaSeeder` | Menjalankan satu seeder |
| `php artisan storage:link` | Membuat link folder foto |
| `php artisan route:list` | Melihat semua route |
| `php artisan optimize:clear` | Membersihkan cache |
| `php artisan schedule:work` | Menjalankan scheduler (development) |
| `php artisan schedule:list` | Melihat jadwal perintah dan waktu jalan berikutnya |
| `php artisan kantin:hapus-transaksi-lama` | Menghapus transaksi lebih dari 6 bulan secara manual |
| `php artisan test` | Menjalankan test |
| `./vendor/bin/pint --dirty` | Merapikan format kode PHP yang diubah |

---

# Lampiran A: Script Presentasi

Lampiran ini berisi script presentasi lengkap, disusun dari kode yang ada di project. Bagian yang diberi tanda *[Demo]* adalah saat yang pas untuk menunjukkan langsung di browser.

## A.1 Pembukaan (±1 menit)

> "Selamat pagi/siang. Saya akan mempresentasikan **Website Kantin**, aplikasi pemesanan makanan berbasis web. Dengan website ini pembeli bisa **memesan langsung dari meja**, lalu **memantau nomor antreannya** sampai pesanannya siap. Staf dapur bisa **mengelola pesanan dan menu** dari satu dashboard.
>
> Masalah yang ingin kami selesaikan: antrean panjang di kasir, pesanan yang tercatat manual, dan pembeli yang tidak tahu kapan pesanannya jadi."

## A.2 Teknologi yang dipakai (±1 menit)

> "Website ini dibangun dengan:
> - **Laravel 13 (PHP 8.3)** di sisi backend: routing, logika bisnis, database, dan autentikasi.
> - **React** di sisi frontend, untuk tampilan yang interaktif.
> - **Inertia.js** sebagai penghubung Laravel dan React. Kami tidak perlu membuat REST API terpisah: controller Laravel langsung mengirim data ke halaman React.
> - **Tailwind CSS** untuk styling, dan **MySQL** sebagai database.
> - **Vite** untuk build aset frontend."

## A.3 Arsitektur kode (±2 menit)

> "Struktur kodenya mengikuti pola **MVC** yang ditambah lapisan **Service**:"

| Lapisan | Lokasi | Fungsi |
|---|---|---|
| **Routes** | `routes/web.php` | Menentukan URL dan controller yang menanganinya |
| **Form Request** | `app/Http/Requests` | Memvalidasi input sebelum masuk ke logika |
| **Controller** | `app/Http/Controllers` | Dibuat tipis: menerima request, memanggil service, mengirim data ke halaman |
| **Service** | `app/Services` | `PesananService`: membuat pesanan, menghitung total, mengurangi stok, mengubah status. `PenghasilanService`: laporan penghasilan dan penghapusan transaksi lama |
| **Model** | `app/Models` | Representasi tabel database (Eloquent ORM) |
| **Pages (React)** | `resources/js/Pages/Kantin` | Tampilan: Menu, Keranjang, Antrean, Dapur, Penghasilan, Kelola, Login |

> "Kami sengaja memisahkan logika ke `PesananService` dan `PenghasilanService` supaya controller tetap bersih dan logikanya mudah diuji dan dipakai ulang."

### Struktur database

> "Ada 8 tabel utama:
> - **kategori**: kelompok menu (Makanan, Minuman, dan seterusnya)
> - **menu**: nama, harga, foto, stok, status tersedia
> - **lauk** dan **menu_lauk**: lauk tambahan; satu menu bisa punya banyak lauk dan satu lauk bisa dipakai di banyak menu (relasi *many-to-many*)
> - **pesanan**: kode pesanan, nomor antrean, nama pembeli, tipe (dine in / take away), metode bayar, status, total
> - **detail_pesanan**: isi tiap pesanan, yaitu menu, jumlah, harga satuan saat dipesan, dan catatan
> - **admin**: akun staf dapur beserta perannya (admin atau kasir), terpisah dari tabel user biasa
> - **arsip_bulan**: daftar bulan yang transaksinya dipilih untuk disimpan permanen"

## A.4 Alur kerja sisi pembeli (±4 menit)

### Langkah 1: Melihat menu (/)

*[Demo halaman Menu]*

> "Saat dibuka, `MenuController@index` mengambil semua kategori dan menu beserta lauknya. Kami memakai **eager loading** (`with('lauk')`) supaya query ke database tidak berulang-ulang (mencegah masalah *N+1*).
>
> Pembeli bisa **mencari** menu dan **memfilter per kategori**. Menu yang stoknya habis atau dinonaktifkan tidak bisa dipesan."

### Langkah 2: Memasukkan ke keranjang

> "Saat memilih menu, pembeli bisa menambah **lauk tambahan**. Keranjang disimpan di **localStorage** browser (`resources/js/lib/cart.jsx`), jadi isinya tidak hilang walaupun halaman di-refresh. Jumlah item juga dibatasi agar tidak melebihi stok."

### Langkah 3: Checkout (/keranjang)

*[Demo halaman Keranjang]*

> "Di halaman keranjang, pembeli mengisi nama, nomor HP (opsional), memilih **Dine In / Take Away**, dan metode bayar **Cash / Transfer / QRIS**. Sistem juga menampilkan **saran minuman** secara acak sebagai rekomendasi tambahan."

### Langkah 4: Pesanan diproses di server

> "Saat tombol pesan ditekan, data dikirim ke `POST /pesanan`. Prosesnya:
> 1. **`PesananRequest`** memvalidasi input: nama wajib diisi, tipe dan metode bayar harus sesuai pilihan, menu harus ada di database.
> 2. **`PesananService@buat`** dijalankan di dalam **database transaction**:
>    - Data menu dikunci (`lockForUpdate`) supaya dua orang yang memesan bersamaan tidak membuat stok jadi minus.
>    - Stok dicek. Kalau tidak cukup, pesanan ditolak dengan pesan error.
>    - Sistem membuat **nomor antrean harian** (A-001, A-002, dan seterusnya) dan **kode pesanan unik** (contoh: `ORD-20261126-001-X7KQ`).
>    - **Harga selalu diambil dari database, bukan dari browser.** Jadi pembeli tidak bisa memanipulasi harga.
>    - Stok menu dikurangi, lalu total dihitung.
> 3. Kalau ada langkah yang gagal, semuanya dibatalkan (*rollback*), sehingga tidak ada data setengah jadi.
>
> Endpoint ini juga diberi **rate limit** (20 request per menit) untuk mencegah spam."

### Langkah 5: Memantau antrean (/antrean)

*[Demo halaman Antrean]*

> "Setelah memesan, pembeli diarahkan ke halaman antrean berisi nomor dan progres pesanannya: **Menunggu → Dimasak → Siap → Selesai**.
>
> Halaman ini **otomatis memperbarui diri setiap 5 detik** dengan fitur `usePoll` dari Inertia. Hanya data pesanan yang diambil ulang, tidak seluruh halaman. Jadi pembeli tidak perlu refresh manual. Saat status berubah jadi *Siap*, muncul pemberitahuan untuk mengambil pesanan di counter.
>
> Pembeli juga bisa mencari pesanannya dengan kode pesanan atau nomor antrean hari ini (misalnya A-007, a-007, atau cukup 7), dan melihat papan antrean semua pesanan yang sedang aktif."

## A.5 Alur kerja sisi staf dapur (±3 menit)

### Login (/dapur/masuk)

*[Demo Login]*

> "Staf login dengan username dan password. Kami memakai **guard autentikasi terpisah bernama `admin`**, sehingga akun staf benar-benar terpisah dari user biasa. Ada dua peran staf: **admin** yang boleh mengelola menu, dan **kasir** yang mengurus pesanan dan melihat penghasilan. Login dibatasi 10 percobaan per menit untuk mencegah *brute force*. Setelah login, session di-*regenerate* demi keamanan."

### Dashboard Dapur (/dapur)

*[Demo Dapur]*

> "Dashboard menampilkan pesanan aktif dalam bentuk kolom: **Menunggu, Diproses, Siap diambil**. Di bagian atas ada statistik **jumlah pesanan selesai hari ini** dan **omzet hari ini**. Kartu omzet bisa diklik untuk membuka halaman Penghasilan.
>
> Alur tombolnya:
> - Pesanan *Menunggu* → **Terima** (jadi Diproses) atau **Tolak** (jadi Dibatalkan)
> - *Diproses* → **Tandai siap diambil**
> - *Siap* → **Selesai**
>
> Setiap perubahan status divalidasi oleh `UpdateStatusPesananRequest`, lalu diproses `PesananService@ubahStatus`. Kalau pesanan **dibatalkan**, **stok otomatis dikembalikan**. Dashboard ini juga melakukan polling setiap 5 detik, jadi pesanan baru langsung muncul tanpa refresh. Staf juga bisa mencari pesanan berdasarkan nomor atau nama."

### Kelola Menu (/dapur/kelola)

*[Demo Kelola]*

> "Halaman ini **khusus admin**. Kasir tidak melihat tombolnya, dan kalau tetap membuka alamatnya, server menolak dengan error 403 lewat middleware `role:admin`.
>
> Di halaman ini admin bisa:
> - **Menambah atau mengedit menu**: nama, deskripsi, harga, stok, kategori, foto, dan lauk yang tersedia
> - **Mengaktifkan/menonaktifkan menu** dengan satu klik
> - **Menghapus menu**. Menu yang **sudah pernah dipesan tidak bisa dihapus** supaya riwayat pesanan tetap utuh; staf cukup menonaktifkannya.
> - **Mengelola lauk tambahan** beserta harganya
>
> Foto disimpan di storage Laravel. Saat foto diganti atau menu dihapus, file lamanya ikut dihapus supaya storage tidak penuh."

### Penghasilan (/dapur/penghasilan)

*[Demo Penghasilan]*

> "Halaman Penghasilan bisa dibuka admin maupun kasir. Ada tiga pilihan rentang: **hari ini**, **7 hari**, dan **30 hari** terakhir. Yang dihitung hanya pesanan berstatus *selesai*.
>
> Halaman ini menampilkan total penghasilan, jumlah transaksi, rata-rata per transaksi, **grafik batang** (per jam untuk hari ini, per hari untuk 7 dan 30 hari), dan daftar 100 transaksi terbaru.
>
> Supaya database tidak terus membengkak, transaksi yang sudah selesai atau dibatalkan **dihapus otomatis setelah 6 bulan** oleh perintah terjadwal yang berjalan setiap hari. Kalau ada bulan yang datanya ingin disimpan, staf cukup **mencentang bulan itu**, dan transaksinya disimpan permanen."

## A.6 Ringkasan alur keseluruhan (±1 menit)

> "Alur lengkapnya:
>
> **Pembeli** buka menu → pilih menu & lauk → keranjang (localStorage) → checkout → **server memvalidasi, mengecek stok, menghitung harga, dan menyimpan** → pembeli mendapat nomor antrean → **Dapur** menerima pesanan → memasak → menandai siap → **halaman antrean pembeli otomatis berubah** → pembeli mengambil pesanan → staf menandai selesai → masuk ke statistik omzet dan halaman Penghasilan."

## A.7 Keunggulan & keamanan (±1 menit)

> "Beberapa poin yang kami perhatikan:
> 1. **Harga dihitung ulang di server.** Data harga dari browser tidak dipercaya.
> 2. **Transaction dan row locking** mencegah stok minus saat banyak pesanan masuk bersamaan.
> 3. **Validasi terpusat** lewat Form Request.
> 4. **Rate limiting** di endpoint pesanan dan login.
> 5. **Data privasi**: nomor HP pembeli hanya dikirim ke tampilan staf, tidak ke halaman antrean publik.
> 6. **Riwayat aman**: menu yang sudah dipesan tidak bisa dihapus.
> 7. **Update otomatis** lewat polling, tanpa perlu refresh.
> 8. **Hak akses berbasis peran**: admin dan kasir punya akses berbeda, dijaga middleware `role:admin`.
> 9. **Database tetap ramping**: transaksi lama dihapus otomatis setelah 6 bulan, kecuali bulan yang dipilih untuk disimpan."

## A.8 Penutup (±30 detik)

> "Ke depannya, website ini bisa dikembangkan dengan **pembayaran online otomatis** (misalnya lewat payment gateway), **notifikasi real-time** dengan WebSocket, dan **ekspor laporan penghasilan** ke Excel atau PDF.
>
> Sekiranya itu presentasi dari kami, terima kasih. Kami persilakan jika ada pertanyaan."

## A.9 Persiapan sebelum presentasi

- **Siapkan data contoh:** jalankan `php artisan migrate --seed` di database yang akan dipakai untuk demo, karena perintah ini bisa mengubah data yang ada. Seeder-nya sudah ada untuk admin, kategori, menu, lauk, dan pesanan.
- **Buka dua jendela berdampingan:** halaman Antrean pembeli dan Dashboard Dapur. Saat status diubah di dapur, penonton bisa melihat halaman pembeli ikut berubah dalam ±5 detik. Ini momen demo paling kuat.
- **Coba dua akun:** login sebagai `admin`, lalu sebagai `kasir`, untuk menunjukkan bahwa tombol Kelola menu hanya muncul untuk admin.
- **Isi data penghasilan:** selesaikan beberapa pesanan sebelum demo, supaya grafik di halaman Penghasilan tidak kosong.

## A.10 Dua hal di kode yang sebaiknya tidak diklaim

- **Midtrans:** library-nya terpasang di `composer.json`, tapi belum dipakai di kode. Pilihan Transfer/QRIS hanya mencatat metode bayar, tidak memproses pembayaran. Jangan diklaim sebagai pembayaran online.
- **Tombol panggil:** route `dapur/pesanan/{id}/panggil` sudah ada, tapi belum ada tombol yang memakainya di halaman Dapur. Jangan didemokan sebagai fitur aktif.

# Riwayat Perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 26 November 2026 | Dokumentasi awal |
| 1.1 | 27 November 2026 | Penjelasan lengkap kode backend, frontend, middleware, dan script presentasi dimasukkan |
| 1.2 | 3 Desember 2026 | Peran admin/kasir dan middleware `EnsureRole`, halaman Penghasilan, penghapusan otomatis transaksi setelah 6 bulan dengan opsi simpan per bulan, pencarian antrean dengan nomor antrean, method spoofing di form edit menu |
