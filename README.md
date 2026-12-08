# Ya!Kosan

Aplikasi web (PWA) untuk **pembayaran sewa dan pengaduan kerusakan kos**. Pemilik kos dan penghuni memakai satu aplikasi yang sama dengan tampilan berbeda sesuai perannya.

Proyek akhir mata kuliah **IF350**, Universitas Multimedia Nusantara (Semester Ganjil 2026/2027), dikerjakan oleh **Ya!Team**.

🌐 **Demo:** https://ya-kosan.my.id

---

## Fitur

### Penghuni
- Dashboard tagihan sewa dan status pembayaran
- Bayar sewa dan upload bukti pembayaran
- Riwayat pembayaran
- Buat pengaduan kerusakan dengan foto, lalu pantau statusnya
- Ajukan perpanjangan sewa
- Notifikasi dan pengumuman dari pemilik
- Halaman profil

### Pemilik
- Kelola kamar dan data penghuni (termasuk membuat akun penghuni)
- Pantau pembayaran dan kirim pengingat
- Kelola pengaduan: ubah status dan tugaskan teknisi
- Buat pengumuman untuk semua penghuni
- Laporan
- Notifikasi

### Aplikasi
- Bisa dipasang di HP dan laptop sebagai aplikasi (PWA)
- Tersedia sebagai APK Android (Trusted Web Activity)

---

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 14 (static export), React 18, TypeScript, Tailwind CSS |
| Backend | PHP 8.1+ (REST API tanpa framework), sesi PHP |
| Database | MySQL / MariaDB |
| Hosting | DirectAdmin (Apache/LiteSpeed) |
| Aplikasi | PWA (service worker + web manifest), APK via PWABuilder |

---

## Struktur Proyek

```
ya-kosan/
├── app/                 # Halaman Next.js
│   ├── owner/           # Halaman pemilik
│   └── tenant/          # Halaman penghuni
├── components/          # Komponen UI dan registrasi PWA
├── lib/                 # Helper API, state, dan komponen bersama
├── public/              # Ikon dan service worker (sw.js)
└── server/
    ├── api/             # Backend PHP (index.php, lib.php, .htaccess)
    │   └── uploads/     # Foto pengaduan dan bukti bayar
    ├── tools/           # Script CLI untuk membuat akun
    ├── schema.sql       # Struktur database dan data contoh
    └── DEPLOY.md        # Panduan deploy lengkap
```

---

## Menjalankan di Lokal

**Kebutuhan:** Node.js 18+, PHP 8.1+, MySQL/MariaDB

1. Install dependency
   ```bash
   npm install
   ```
2. Buat database lokal, lalu import `server/schema.sql`.
3. Salin konfigurasi dan isi data database lokal
   ```bash
   cp server/api/config.example.php server/api/config.php
   ```
4. Jalankan backend dan frontend di dua terminal terpisah
   ```bash
   php -S localhost:8000 server/router.php
   npm run dev
   ```
5. Buka http://localhost:3000

Untuk membuat akun lewat terminal:
```bash
php server/tools/create_user.php owner pemilik@email.com "passwordkuat" "Nama Pemilik"
php server/tools/create_user.php tenant penghuni@email.com "passwordkuat" "Nama Penghuni" 12
```

---

## Deploy

Ringkasnya: jalankan `npm run build`, upload isi `out/` ke `public_html/`, upload `server/api/` ke `public_html/api/`, buat `config.php` di server, lalu import `schema.sql`. Panduan lengkap ada di [`server/DEPLOY.md`](server/DEPLOY.md).

> `server/api/config.php` berisi kredensial database dan **tidak** disimpan di repository.

---

## API

Semua endpoint berada di `/api` dan memakai sesi PHP (cookie httpOnly).

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/login`, `/logout` | Semua |
| GET | `/me`, `/state` | Login |
| POST | `/payments`, `/complaints`, `/extension` | Penghuni |
| POST | `/rooms`, `/reminders`, `/announcements` | Pemilik |
| POST | `/complaints/{id}/status`, `/complaints/{id}/assign` | Pemilik |
| POST | `/notices/read` | Login |

---

## Batasan yang Diketahui

- Belum ada pembatasan percobaan login.
- Status "Lunas" belum di-reset otomatis setiap bulan.
- Belum ada fitur ganti password dari aplikasi.
