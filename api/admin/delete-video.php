<?php
/* Elimina un video de /videos y deja de servirlo en la galería */

require __DIR__ . '/../bootstrap.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    e3d_fail('Método no permitido', 405, 'method');
}

e3d_require_admin();
e3d_require_csrf();

$body = e3d_body();
$file = isset($body['file']) ? str_replace('\\', '/', trim((string) $body['file'])) : '';
if (!e3d_video_path_ok($file)) {
    e3d_fail('Ruta de video inválida.', 422, 'invalid');
}

$root = realpath(e3d_video_dir());
$target = realpath(dirname(__DIR__, 2) . '/' . $file);

if ($root !== false && $target !== false) {
    $inside = strpos($target, $root . DIRECTORY_SEPARATOR) === 0;
    if (!$inside) {
        e3d_fail('Ruta de video inválida.', 422, 'invalid');
    }
    if (is_file($target) && !@unlink($target)) {
        e3d_log('delete-video: no se pudo borrar ' . $target);
        e3d_fail('No se pudo borrar el archivo. Revisa los permisos de /videos.', 500, 'unlink_failed');
    }

    /* Si la carpeta de la categoría quedó vacía, se elimina */
    $categoryDir = dirname($target);
    if ($categoryDir !== $root && is_dir($categoryDir)) {
        $left = @scandir($categoryDir);
        if ($left !== false && count(array_diff($left, array('.', '..'))) === 0) {
            @rmdir($categoryDir);
        }
    }
}

e3d_json(array('ok' => true));
