<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
startSession();

$path = preg_replace('#^/api#', '', (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH)) ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    // Custom header forces a CORS preflight for cross-site requests, which this API never allows.
    if ($method !== 'GET' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'fetch') {
        fail(403, 'Permintaan tidak valid.');
    }
    route($method, $path);
    fail(404, 'Rute tidak ditemukan.');
} catch (PDOException $e) {
    error_log('[ya-kosan] ' . $e->getMessage());
    if ($e->getCode() === '23000') {
        fail(409, 'Data sudah ada (nomor kamar atau email).');
    }
    fail(500, 'Terjadi kesalahan di server.');
}

function route(string $m, string $p): void
{
    $pdo = db();
    $u = me();

    if ($m === 'GET' && $p === '/me') {
        if (!$u) fail(401, 'Belum masuk.');
        out(['user' => publicUser($u)]);
    }
    if ($m === 'POST' && $p === '/login') login($pdo);
    if ($m === 'POST' && $p === '/logout') {
        session_destroy();
        out(['ok' => true]);
    }
    if ($m === 'GET' && $p === '/state') {
        if (!$u) fail(401, 'Silakan masuk terlebih dahulu.');
        out(state($pdo, $u));
    }
    if ($m === 'POST' && $p === '/payments') payRent($pdo, need($u, 'tenant'));
    if ($m === 'POST' && $p === '/rooms') addRoom($pdo, need($u, 'owner'));
    if ($m === 'POST' && $p === '/reminders') remind($pdo, need($u, 'owner'));
    if ($m === 'POST' && $p === '/complaints') createComplaint($pdo, need($u, 'tenant'));
    if ($m === 'POST' && $p === '/announcements') createAnnouncement($pdo, need($u, 'owner'));
    if ($m === 'POST' && $p === '/notices/read') markRead($pdo, need($u, $u['role'] ?? ''));
    if ($m === 'POST' && $p === '/extension') extension($pdo, need($u, 'tenant'));
    if ($m === 'POST' && preg_match('#^/complaints/(\d+)/(status|assign)$#', $p, $mm)) {
        need($u, 'owner');
        if ($mm[2] === 'status') setStatus($pdo, (int)$mm[1]);
        else assign($pdo, (int)$mm[1]);
    }
}

function login(PDO $pdo): void
{
    $in = input();
    $email = strtolower(text($in, 'email', 190, 'Email'));
    $role = (string)($in['role'] ?? '');
    $pass = (string)($in['password'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Email tidak valid.');

    $st = $pdo->prepare('SELECT * FROM users WHERE email = ?');
    $st->execute([$email]);
    $row = $st->fetch();
    if (!$row || $row['role'] !== $role || !password_verify($pass, $row['password_hash'])) {
        fail(401, 'Email, kata sandi, atau peran tidak cocok.');
    }
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$row['id'];
    out(['user' => publicUser($row)]);
}

function state(PDO $pdo, array $u): array
{
    if ($u['role'] === 'owner') {
        $rooms = $pdo->query('SELECT * FROM rooms ORDER BY no')->fetchAll();
        $payments = [];
        $complaints = $pdo->query('SELECT * FROM complaints ORDER BY id DESC')->fetchAll();
        $notices = $pdo->query("SELECT * FROM notices WHERE to_role = 'owner' ORDER BY id DESC LIMIT 50")->fetchAll();
    } else {
        $room = $u['room_no'];
        $st = $pdo->prepare('SELECT * FROM rooms WHERE no = ?');
        $st->execute([$room]);
        $rooms = $st->fetchAll();
        $st = $pdo->prepare('SELECT * FROM payments WHERE room_no = ? ORDER BY id DESC');
        $st->execute([$room]);
        $payments = $st->fetchAll();
        $st = $pdo->prepare('SELECT * FROM complaints WHERE room_no = ? ORDER BY id DESC');
        $st->execute([$room]);
        $complaints = $st->fetchAll();
        $st = $pdo->prepare("SELECT * FROM notices WHERE to_role = 'tenant' AND room_no = ? ORDER BY id DESC LIMIT 50");
        $st->execute([$room]);
        $notices = $st->fetchAll();
    }

    $events = [];
    if ($complaints) {
        $ids = array_column($complaints, 'id');
        $ph = implode(',', array_fill(0, count($ids), '?'));
        $st = $pdo->prepare("SELECT complaint_id, text, created_at FROM complaint_events WHERE complaint_id IN ($ph) ORDER BY id");
        $st->execute($ids);
        foreach ($st->fetchAll() as $e) {
            $events[(int)$e['complaint_id']][] = ['at' => shortDate($e['created_at']), 'text' => $e['text']];
        }
    }

    $announcements = $pdo->query('SELECT * FROM announcements ORDER BY id DESC')->fetchAll();

    return [
        'user' => publicUser($u),
        'rooms' => array_map(fn($r) => [
            'no' => $r['no'], 'tenant' => $r['tenant_name'], 'phone' => $r['phone'], 'status' => $r['status'],
            'moveIn' => fmtDate($r['move_in']), 'leaseEnd' => fmtDate($r['lease_end']), 'deposit' => (int)$r['deposit'],
        ], $rooms),
        'payments' => array_map(fn($p) => [
            'id' => (int)$p['id'], 'period' => $p['period'], 'amount' => (int)$p['amount'],
            'method' => $p['method'], 'date' => fmtDate($p['paid_at']), 'ref' => $p['ref'],
        ], $payments),
        'complaints' => array_map(fn($c) => [
            'id' => (int)$c['id'], 'title' => $c['title'], 'category' => $c['category'], 'room' => $c['room_no'],
            'priority' => $c['priority'], 'status' => $c['status'], 'time' => ago($c['created_at']),
            'photo' => $c['photo_url'], 'technician' => $c['technician'],
            'cost' => $c['cost'] !== null ? (int)$c['cost'] : null,
            'timeline' => $events[(int)$c['id']] ?? [],
        ], $complaints),
        'announcements' => array_map(fn($a) => [
            'id' => (int)$a['id'], 'title' => $a['title'], 'body' => $a['body'], 'date' => fmtDate($a['created_at']),
        ], $announcements),
        'notices' => array_map(fn($n) => [
            'id' => (int)$n['id'], 'to' => $n['to_role'], 'text' => $n['text'],
            'time' => ago($n['created_at']), 'read' => $n['read_at'] !== null,
        ], $notices),
    ];
}

function payRent(PDO $pdo, array $u): void
{
    $in = input();
    $method = text($in, 'method', 20, 'Metode pembayaran');
    if (!in_array($method, METHODS, true)) fail(422, 'Metode pembayaran tidak valid.');

    $room = $u['room_no'];
    $st = $pdo->prepare('SELECT status FROM rooms WHERE no = ?');
    $st->execute([$room]);
    $cur = $st->fetch();
    if (!$cur) fail(404, 'Kamar tidak ditemukan.');
    if ($cur['status'] === 'Lunas') fail(409, 'Sewa bulan ini sudah lunas.');

    $period = ID_MONTHS_LONG[(int)date('n') - 1] . ' ' . date('Y');
    $ref = 'YK-' . date('ymd') . '-' . $room . '-' . strtoupper(bin2hex(random_bytes(2)));
    $pdo->beginTransaction();
    try {
        $pdo->prepare('INSERT INTO payments (room_no, period, amount, method, ref, paid_at) VALUES (?, ?, ?, ?, ?, NOW())')
            ->execute([$room, $period, config()['rent'], $method, $ref]);
        $pdo->prepare("UPDATE rooms SET status = 'Lunas' WHERE no = ?")->execute([$room]);
        notice($pdo, 'tenant', $room, "Pembayaran sewa $period berhasil via $method");
        notice($pdo, 'owner', $room, "Kamar $room sudah membayar sewa $period");
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['ok' => true]);
}

function addRoom(PDO $pdo, array $u): void
{
    $in = input();
    $no = text($in, 'no', 10, 'Nomor kamar');
    $tenant = text($in, 'tenant', 120, 'Nama penghuni');
    $phone = text($in, 'phone', 30, 'Telepon');
    $leaseEnd = text($in, 'leaseEnd', 10, 'Berakhir sewa');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $leaseEnd)) fail(422, 'Format tanggal berakhir sewa tidak valid.');
    $deposit = max(0, (int)($in['deposit'] ?? config()['rent']));
    $email = strtolower(text($in, 'email', 190, 'Email penghuni'));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Email penghuni tidak valid.');
    $pass = (string)($in['password'] ?? '');
    if (strlen($pass) < 8) fail(422, 'Kata sandi penghuni minimal 8 karakter.');

    $pdo->beginTransaction();
    try {
        $pdo->prepare("INSERT INTO rooms (no, tenant_name, phone, status, move_in, lease_end, deposit) VALUES (?, ?, ?, 'Belum bayar', CURDATE(), ?, ?)")
            ->execute([$no, $tenant, $phone, $leaseEnd, $deposit]);
        $pdo->prepare("INSERT INTO users (name, email, password_hash, role, room_no) VALUES (?, ?, ?, 'tenant', ?)")
            ->execute([$tenant, $email, password_hash($pass, PASSWORD_DEFAULT), $no]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['ok' => true]);
}

function remind(PDO $pdo, array $u): void
{
    $no = text(input(), 'no', 10, 'Nomor kamar');
    $st = $pdo->prepare('SELECT no FROM rooms WHERE no = ?');
    $st->execute([$no]);
    if (!$st->fetch()) fail(404, 'Kamar tidak ditemukan.');
    notice($pdo, 'tenant', $no, 'Pengingat pembayaran sewa dari pemilik');
    out(['ok' => true]);
}

function createComplaint(PDO $pdo, array $u): void
{
    $in = input();
    $title = text($in, 'title', 150, 'Judul');
    $category = text($in, 'category', 40, 'Kategori');
    $priority = text($in, 'priority', 10, 'Prioritas');
    if (!in_array($category, CATEGORIES, true)) fail(422, 'Kategori tidak valid.');
    if (!in_array($priority, PRIORITIES, true)) fail(422, 'Prioritas tidak valid.');
    $photo = saveUpload();

    $pdo->beginTransaction();
    try {
        $pdo->prepare("INSERT INTO complaints (room_no, title, category, priority, status, photo_url) VALUES (?, ?, ?, ?, 'Diterima', ?)")
            ->execute([$u['room_no'], $title, $category, $priority, $photo]);
        $id = (int)$pdo->lastInsertId();
        $pdo->prepare('INSERT INTO complaint_events (complaint_id, text) VALUES (?, ?)')->execute([$id, 'Komplain diterima']);
        notice($pdo, 'owner', $u['room_no'], "Komplain baru dari kamar {$u['room_no']}: $title");
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['id' => $id]);
}

function complaintRow(PDO $pdo, int $id): array
{
    $st = $pdo->prepare('SELECT * FROM complaints WHERE id = ?');
    $st->execute([$id]);
    $c = $st->fetch();
    if (!$c) fail(404, 'Komplain tidak ditemukan.');
    return $c;
}

function setStatus(PDO $pdo, int $id): void
{
    $status = text(input(), 'status', 20, 'Status');
    if (!in_array($status, COMPLAINT_STATUSES, true)) fail(422, 'Status tidak valid.');
    $c = complaintRow($pdo, $id);

    $pdo->beginTransaction();
    try {
        $pdo->prepare('UPDATE complaints SET status = ? WHERE id = ?')->execute([$status, $id]);
        $pdo->prepare('INSERT INTO complaint_events (complaint_id, text) VALUES (?, ?)')->execute([$id, "Status diubah ke $status"]);
        notice($pdo, 'tenant', $c['room_no'], "Status komplain \"{$c['title']}\": $status");
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['ok' => true]);
}

function assign(PDO $pdo, int $id): void
{
    $in = input();
    $tech = text($in, 'technician', 80, 'Nama teknisi');
    $cost = max(0, (int)($in['cost'] ?? 0));
    $c = complaintRow($pdo, $id);

    $pdo->beginTransaction();
    try {
        $pdo->prepare('UPDATE complaints SET technician = ?, cost = ? WHERE id = ?')->execute([$tech, $cost, $id]);
        $pdo->prepare('INSERT INTO complaint_events (complaint_id, text) VALUES (?, ?)')->execute([$id, "Teknisi $tech ditugaskan"]);
        notice($pdo, 'tenant', $c['room_no'], "Teknisi $tech ditugaskan untuk \"{$c['title']}\"");
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['ok' => true]);
}

function createAnnouncement(PDO $pdo, array $u): void
{
    $in = input();
    $title = text($in, 'title', 150, 'Judul');
    $body = text($in, 'body', 2000, 'Isi');

    $pdo->beginTransaction();
    try {
        $pdo->prepare('INSERT INTO announcements (title, body) VALUES (?, ?)')->execute([$title, $body]);
        foreach ($pdo->query('SELECT no FROM rooms')->fetchAll(PDO::FETCH_COLUMN) as $no) {
            notice($pdo, 'tenant', $no, "Pengumuman baru: $title");
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    out(['ok' => true]);
}

function markRead(PDO $pdo, array $u): void
{
    if ($u['role'] === 'owner') {
        $pdo->exec("UPDATE notices SET read_at = NOW() WHERE to_role = 'owner' AND read_at IS NULL");
    } else {
        $pdo->prepare("UPDATE notices SET read_at = NOW() WHERE to_role = 'tenant' AND room_no = ? AND read_at IS NULL")
            ->execute([$u['room_no']]);
    }
    out(['ok' => true]);
}

function extension(PDO $pdo, array $u): void
{
    notice($pdo, 'owner', $u['room_no'], "Penghuni kamar {$u['room_no']} mengajukan perpanjangan sewa");
    notice($pdo, 'tenant', $u['room_no'], 'Permintaan perpanjangan sewa terkirim ke pemilik');
    out(['ok' => true]);
}
