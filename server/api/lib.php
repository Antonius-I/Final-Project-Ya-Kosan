<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

const ID_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const ID_MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const CATEGORIES = ['Saluran air', 'Listrik', 'Peralatan', 'Hama'];
const PRIORITIES = ['Tinggi', 'Sedang', 'Rendah'];
const COMPLAINT_STATUSES = ['Diterima', 'Dalam proses', 'Selesai'];
const METHODS = ['QRIS', 'Virtual account', 'E-wallet'];

function config(): array
{
    static $c = null;
    return $c ??= require __DIR__ . '/config.php';
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }
    $d = config()['db'];
    $pdo = new PDO(
        "mysql:host={$d['host']};dbname={$d['name']};charset={$d['charset']}",
        $d['user'],
        $d['pass'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+07:00'",
        ]
    );
    return $pdo;
}

function startSession(): void
{
    session_name('yksess');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function out(mixed $data, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(int $code, string $msg): never
{
    out(['error' => $msg], $code);
}

function input(): array
{
    if (str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        $j = json_decode(file_get_contents('php://input') ?: '', true);
        return is_array($j) ? $j : [];
    }
    return $_POST;
}

function text(array $in, string $key, int $max, string $label): string
{
    $v = trim((string)($in[$key] ?? ''));
    if ($v === '') {
        fail(422, "$label wajib diisi.");
    }
    if (mb_strlen($v) > $max) {
        fail(422, "$label terlalu panjang (maks $max karakter).");
    }
    return $v;
}

function me(): ?array
{
    $uid = $_SESSION['uid'] ?? null;
    if (!$uid) {
        return null;
    }
    $st = db()->prepare('SELECT id, name, email, role, room_no FROM users WHERE id = ?');
    $st->execute([$uid]);
    return $st->fetch() ?: null;
}

function publicUser(array $u): array
{
    return ['role' => $u['role'], 'name' => $u['name'], 'email' => $u['email'], 'room_no' => $u['room_no']];
}

function need(?array $u, string $role): array
{
    if (!$u) {
        fail(401, 'Silakan masuk terlebih dahulu.');
    }
    if ($u['role'] !== $role) {
        fail(403, 'Akses ditolak.');
    }
    return $u;
}

function fmtDate(?string $d): string
{
    if (!$d) {
        return '';
    }
    $t = strtotime($d);
    return date('j', $t) . ' ' . ID_MONTHS[(int)date('n', $t) - 1] . ' ' . date('Y', $t);
}

function shortDate(string $dt): string
{
    $t = strtotime($dt);
    return date('j', $t) . ' ' . ID_MONTHS[(int)date('n', $t) - 1];
}

function ago(string $dt): string
{
    $diff = time() - strtotime($dt);
    if ($diff < 120) return 'Baru saja';
    if ($diff < 3600) return floor($diff / 60) . ' menit lalu';
    if ($diff < 86400) return floor($diff / 3600) . ' jam lalu';
    if ($diff < 7 * 86400) return floor($diff / 86400) . ' hari lalu';
    return fmtDate(substr($dt, 0, 10));
}

function notice(PDO $pdo, string $to, ?string $room, string $text): void
{
    $pdo->prepare('INSERT INTO notices (to_role, room_no, text) VALUES (?, ?, ?)')->execute([$to, $room, $text]);
}

function saveUpload(): ?string
{
    $f = $_FILES['photo'] ?? null;
    if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($f['error'] ?? 0) !== UPLOAD_ERR_OK) {
        fail(422, 'Foto gagal diunggah.');
    }
    $cfg = config();
    if ($f['size'] > $cfg['upload_max_bytes']) {
        fail(422, 'Ukuran foto maksimal 5 MB.');
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$mime] ?? null;
    if ($ext === null) {
        fail(422, 'Format foto harus JPG, PNG, atau WebP.');
    }
    if (!is_dir($cfg['upload_dir']) && !mkdir($cfg['upload_dir'], 0755, true)) {
        fail(500, 'Folder unggahan tidak tersedia.');
    }
    $name = bin2hex(random_bytes(16)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], $cfg['upload_dir'] . '/' . $name)) {
        fail(500, 'Foto gagal disimpan.');
    }
    return '/api/uploads/' . $name;
}
