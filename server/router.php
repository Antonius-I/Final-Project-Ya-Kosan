<?php
// Hanya untuk tes lokal. Setelah `npm run build`, dari folder proyek jalankan:
//   php -S localhost:8000 -t out server/router.php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (str_starts_with($path, '/api/uploads/')) {
    $file = __DIR__ . '/api/uploads/' . basename($path);
    if (is_file($file)) {
        header('Content-Type: ' . mime_content_type($file));
        readfile($file);
        return true;
    }
    http_response_code(404);
    return true;
}
if (str_starts_with($path, '/api/')) {
    require __DIR__ . '/api/index.php';
    return true;
}
return false;
