<?php
// CLI saja. Jalankan lewat SSH, bukan dari browser.
// Contoh:
//   YK_CONFIG=$HOME/domains/DOMAIN/public_html/api/config.php php create_user.php owner pemilik@email.com "passwordkuat" "Ibu Sari"
//   YK_CONFIG=... php create_user.php tenant penghuni@email.com "passwordkuat" "Test Tenant" 12
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

[, $role, $email, $pass, $name, $room] = array_pad($argv, 6, null);
if (!in_array($role, ['owner', 'tenant'], true) || !$email || strlen((string)$pass) < 8 || !$name
    || ($role === 'tenant' && !$room)) {
    fwrite(STDERR, "Pakai: php create_user.php owner|tenant EMAIL PASSWORD(min 8) \"NAMA\" [NOMOR_KAMAR]\n");
    exit(1);
}

$cfg = require getenv('YK_CONFIG') ?: __DIR__ . '/../api/config.php';
$d = $cfg['db'];
$pdo = new PDO("mysql:host={$d['host']};dbname={$d['name']};charset={$d['charset']}", $d['user'], $d['pass'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);
$pdo->prepare('INSERT INTO users (name, email, password_hash, role, room_no) VALUES (?, ?, ?, ?, ?)')
    ->execute([$name, strtolower($email), password_hash($pass, PASSWORD_DEFAULT), $role, $role === 'tenant' ? $room : null]);
echo "Akun $role dibuat: $email\n";
