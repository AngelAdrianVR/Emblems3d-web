<?php
/* Subida de videos por categoría — se guardan en /videos/<slug>/ del proyecto */

require __DIR__ . '/../bootstrap.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    e3d_fail('Método no permitido', 405, 'method');
}

e3d_require_admin();
e3d_require_csrf();

$slug = e3d_slug(isset($_POST['category']) ? (string) $_POST['category'] : '');
if ($slug === '') {
    e3d_fail('Falta la categoría del video.', 422, 'invalid');
}

if (!isset($_FILES['video']) || !is_array($_FILES['video'])) {
    $contentLength = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
    if ($contentLength > 0) {
        e3d_fail('El video supera el tamaño que acepta PHP (post_max_size).', 413, 'too_large');
    }
    e3d_fail('No se recibió ningún video.', 422, 'no_file');
}

$upload = $_FILES['video'];
$error = isset($upload['error']) ? (int) $upload['error'] : UPLOAD_ERR_NO_FILE;
if ($error !== UPLOAD_ERR_OK) {
    $messages = array(
        UPLOAD_ERR_INI_SIZE => 'El video supera el límite de PHP (upload_max_filesize).',
        UPLOAD_ERR_FORM_SIZE => 'El video supera el límite del formulario.',
        UPLOAD_ERR_PARTIAL => 'La subida se interrumpió. Inténtalo de nuevo.',
        UPLOAD_ERR_NO_FILE => 'No se recibió ningún video.',
        UPLOAD_ERR_NO_TMP_DIR => 'PHP no tiene carpeta temporal; revisa la configuración del hosting.',
        UPLOAD_ERR_CANT_WRITE => 'No se pudo escribir el video en el servidor.',
        UPLOAD_ERR_EXTENSION => 'Una extensión de PHP bloqueó la subida.',
    );
    $message = isset($messages[$error]) ? $messages[$error] : 'No se pudo subir el video.';
    e3d_fail($message, $error === UPLOAD_ERR_INI_SIZE ? 413 : 422, 'upload_error');
}

$maxMb = e3d_video_limit_mb();
$maxBytes = $maxMb * 1024 * 1024;
$size = isset($upload['size']) ? (int) $upload['size'] : 0;
if ($size <= 0) {
    e3d_fail('El archivo está vacío.', 422, 'empty');
}
if ($size > $maxBytes) {
    e3d_fail('El video pesa más de ' . $maxMb . ' MB. Comprime o recorta el archivo.', 413, 'too_large');
}

$tmp = isset($upload['tmp_name']) ? (string) $upload['tmp_name'] : '';
if ($tmp === '' || !is_uploaded_file($tmp)) {
    e3d_fail('La subida no es válida.', 422, 'invalid_upload');
}

$mime = function_exists('finfo_open')
    ? (string) (new finfo(FILEINFO_MIME_TYPE))->file($tmp)
    : (string) ($upload['type'] ?? '');
$extMap = e3d_video_ext_map();
if (!isset($extMap[$mime])) {
    e3d_fail('Formato no permitido. Usa MP4, WebM, MOV, OGV o M4V.', 415, 'bad_type');
}
$ext = $extMap[$mime];

$dir = e3d_video_dir() . '/' . $slug;
if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
    e3d_log('upload-video: no se pudo crear ' . $dir);
    e3d_fail('No se pudo crear la carpeta de videos. Revisa los permisos de /videos.', 500, 'mkdir');
}

$name = 'v' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
$target = $dir . '/' . $name;
if (!@move_uploaded_file($tmp, $target)) {
    e3d_log('upload-video: no se pudo mover a ' . $target);
    e3d_fail('No se pudo guardar el video en /videos. Revisa los permisos.', 500, 'move_failed');
}

@chmod($target, 0644);

$file = e3d_video_rel_dir($slug) . '/' . $name;
e3d_json(array(
    'ok' => true,
    'video' => array(
        'id' => e3d_rand_id('v'),
        'file' => $file,
        'url' => $file,
        'mime' => $mime,
        'size' => (int) @filesize($target),
        'addedAt' => gmdate('c'),
    ),
));
