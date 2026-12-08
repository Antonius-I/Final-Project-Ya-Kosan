-- Jalankan sekali lewat phpMyAdmin (DirectAdmin > MySQL Management > phpMyAdmin).
-- Pilih database kamu dulu, lalu Import file ini.

CREATE TABLE IF NOT EXISTS rooms (
  no VARCHAR(10) NOT NULL PRIMARY KEY,
  tenant_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  status ENUM('Lunas','Belum bayar','Terlambat') NOT NULL DEFAULT 'Belum bayar',
  move_in DATE NOT NULL,
  lease_end DATE NOT NULL,
  deposit INT UNSIGNED NOT NULL DEFAULT 1500000
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('tenant','owner') NOT NULL,
  room_no VARCHAR(10) NULL,
  CONSTRAINT fk_users_room FOREIGN KEY (room_no) REFERENCES rooms(no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_no VARCHAR(10) NOT NULL,
  period VARCHAR(40) NOT NULL,
  amount INT UNSIGNED NOT NULL,
  method VARCHAR(20) NOT NULL,
  ref VARCHAR(40) NOT NULL,
  paid_at DATETIME NOT NULL,
  INDEX idx_payments_room (room_no),
  CONSTRAINT fk_payments_room FOREIGN KEY (room_no) REFERENCES rooms(no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_no VARCHAR(10) NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(40) NOT NULL,
  priority ENUM('Tinggi','Sedang','Rendah') NOT NULL DEFAULT 'Sedang',
  status ENUM('Diterima','Dalam proses','Selesai') NOT NULL DEFAULT 'Diterima',
  photo_url VARCHAR(255) NULL,
  technician VARCHAR(80) NULL,
  cost INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_complaints_room (room_no),
  CONSTRAINT fk_complaints_room FOREIGN KEY (room_no) REFERENCES rooms(no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS complaint_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  complaint_id INT NOT NULL,
  text VARCHAR(190) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  to_role ENUM('tenant','owner') NOT NULL,
  room_no VARCHAR(10) NULL,
  text VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at DATETIME NULL,
  INDEX idx_notices_target (to_role, room_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data awal demo. Akun login dibuat lewat server/tools/create_user.php.
INSERT IGNORE INTO rooms (no, tenant_name, phone, status, move_in, lease_end, deposit) VALUES
  ('12', 'Test Tenant', '0812-0000-0012', 'Belum bayar', '2026-01-01', '2026-12-31', 1500000),
  ('07', 'Tenant A',    '0812-0000-0007', 'Terlambat',  '2026-03-01', '2027-02-28', 1500000),
  ('03', 'Tenant B',    '0812-0000-0003', 'Lunas',      '2026-06-01', '2027-05-31', 1500000),
  ('08', 'Tenant C',    '0812-0000-0008', 'Lunas',      '2026-07-15', '2027-07-14', 1500000);

INSERT IGNORE INTO payments (id, room_no, period, amount, method, ref, paid_at) VALUES
  (1, '12', 'September 2026', 1500000, 'Virtual account', 'YK-260901-12', '2026-09-01 09:00:00'),
  (2, '12', 'Oktober 2026',   1500000, 'E-wallet',        'YK-261002-12', '2026-10-02 10:00:00'),
  (3, '12', 'November 2026',  1500000, 'QRIS',            'YK-261101-12', '2026-11-01 08:30:00');

INSERT IGNORE INTO complaints (id, room_no, title, category, priority, status, technician, cost, created_at) VALUES
  (1, '12', 'Pipa bocor di kamar mandi', 'Saluran air', 'Tinggi', 'Dalam proses', 'Pak Hadi', 150000, '2026-12-06 09:00:00'),
  (2, '03', 'Lampu koridor mati',        'Listrik',     'Sedang', 'Selesai',       NULL,       NULL,   '2026-12-01 10:00:00'),
  (3, '08', 'AC tidak dingin',           'Peralatan',   'Sedang', 'Diterima',      NULL,       NULL,   '2026-12-08 07:00:00');

INSERT IGNORE INTO complaint_events (complaint_id, text, created_at) VALUES
  (1, 'Komplain diterima', '2026-12-06 09:00:00'),
  (1, 'Teknisi Pak Hadi ditugaskan', '2026-12-07 09:00:00'),
  (1, 'Pengecekan dijadwalkan', '2026-12-08 09:00:00'),
  (2, 'Komplain diterima', '2026-12-01 10:00:00'),
  (2, 'Lampu diganti', '2026-12-03 10:00:00'),
  (3, 'Komplain diterima', '2026-12-08 07:00:00');

INSERT IGNORE INTO announcements (id, title, body, created_at) VALUES
  (1, 'Perbaikan pompa air', 'Kamis 10 Des, 14.00–16.00. Air mungkin mati sebentar.', '2026-12-07 08:00:00'),
  (2, 'Kode gerbang diganti', 'Kode baru tersedia di meja penjaga.', '2026-12-05 08:00:00');
