# Deploy ke DirectAdmin

Syarat: PHP 8.1 atau lebih baru (pilih di "Select PHP Version"), MySQL, dan `AllowOverride` aktif (biasanya sudah aktif di DirectAdmin).

## 1. Build frontend
```
npm install
npm run build        # hasil statis ada di folder out/
```

## 2. Buat database
1. DirectAdmin > MySQL Management > Create New Database. Catat nama DB, user, dan password.
2. Buka phpMyAdmin dari menu yang sama, pilih database itu, lalu Import `server/schema.sql`.

## 3. Isi konfigurasi
Edit `server/api/config.php`: isi `name`, `user`, dan `pass`.

## 4. Upload
Lewat File Manager atau FTP:
- Isi folder `out/` ke `domains/DOMAIN/public_html/`
- Folder `server/api/` ke `domains/DOMAIN/public_html/api/` (termasuk `.htaccess`, `config.php`, dan folder `uploads/`)
- `server/schema.sql` dan `server/tools/` jangan diupload ke public_html.

Pastikan folder `public_html/api/uploads/` bisa ditulis PHP (permission 755 atau 775).

## 5. Buat akun pemilik dan penghuni (SSH)
Taruh `server/tools/` di luar public_html, misalnya di `~/tools/`:
```
cd ~/tools
YK_CONFIG=$HOME/domains/DOMAIN/public_html/api/config.php php create_user.php owner pemilik@email.com "passwordkuat" "Nama Pemilik"
YK_CONFIG=$HOME/domains/DOMAIN/public_html/api/config.php php create_user.php tenant penghuni@email.com "passwordkuat" "Test Tenant" 12
```
Akun penghuni juga bisa dibuat dari menu "Penghuni & kamar" setelah masuk sebagai pemilik. Kamar 12 sudah ada di data awal `schema.sql`.

## 6. Tes
Buka `https://DOMAIN/`, lalu masuk sebagai Pemilik atau Penghuni.

## Tes lokal sebelum upload
Butuh PHP 8.1+ dan MySQL lokal. Isi `server/api/config.php` dengan DB lokal, import `schema.sql`.

Mode development (`npm run dev`): jalankan API di terminal terpisah, lalu buka http://localhost:3000.
```
php -S localhost:8000 server/router.php
npm run dev
```
Next.js meneruskan `/api` ke port 8000. Tanpa server PHP, login akan menampilkan pesan "API tidak ditemukan (404)".

Mode produksi lokal:
```
npm run build
php -S localhost:8000 -t out server/router.php
```
Buka http://localhost:8000.

## Catatan keamanan dan batasan
- Login memakai sesi PHP dengan cookie httpOnly dan SameSite=Lax. Aktifkan HTTPS (SSL) di DirectAdmin.
- Belum ada pembatasan percobaan login. Tambahkan jika dibuka untuk publik.
- Foto diperiksa tipenya dengan finfo, dan folder uploads tidak menjalankan PHP.
- Status "Lunas" bertahan sampai diubah manual. Belum ada reset otomatis tiap bulan.
- Jika file foto tersimpan tetapi penyimpanan data gagal, file foto tertinggal di folder uploads.
