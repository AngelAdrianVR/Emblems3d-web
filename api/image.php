<?php
/* ============================================================
   Proxy y caché de imágenes del ERP — Emblemas 3D
   GET /api/image.php?m=<mediaId>&w=<ancho>
   ------------------------------------------------------------
   Descarga la imagen desde el ERP (solo lectura), genera una
   miniatura si GD está disponible y la guarda en api/cache.
   ============================================================ */

require __DIR__ . '/bootstrap.php';

$mediaId = isset($_GET['m']) ? (int) $_GET['m'] : 0;
$width = isset($_GET['w']) ? (int) $_GET['w'] : 800;
if ($width < 80) {
    $width = 80;
}
if ($width > 2000) {
    $width = 2000;
}

function e3d_image_fail()
{
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    echo 'Imagen no disponible';
    exit;
}

if ($mediaId <= 0) {
    e3d_image_fail();
}

try {
    $pdo = e3d_db();
    $stmt = $pdo->prepare("SELECT id, file_name, mime_type
                           FROM media
                           WHERE id = ? AND model_type = ? AND mime_type LIKE 'image/%'
                           LIMIT 1");
    $stmt->execute(array($mediaId, 'App\\Models\\Product'));
    $media = $stmt->fetch();
} catch (Throwable $e) {
    e3d_log('image: ' . $e->getMessage());
    e3d_image_fail();
}

if (!$media) {
    e3d_image_fail();
}

$fileName = basename((string) $media['file_name']);
$mime = (string) $media['mime_type'];

$extMap = array(
    'image/jpeg' => 'jpg',
    'image/jpg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
);
$ext = isset($extMap[$mime]) ? $extMap[$mime] : 'jpg';

$cacheDir = __DIR__ . '/cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0775, true);
}
/* La caché usa disco del hosting (no del repositorio). Se puede desactivar con
   IMAGE_CACHE=off en api/.env; si la carpeta no es escribible, se sirve igual. */
$useCache = strtolower(trim((string) e3d_env('IMAGE_CACHE', 'on'))) !== 'off'
    && is_dir($cacheDir)
    && is_writable($cacheDir);
if (!$useCache) {
    e3d_log('image: caché desactivada o sin permisos de escritura; se sirve sin guardar');
}

/* Se purgan los archivos viejos una vez por hora (no requiere cron) */
$cacheTtlDays = (int) e3d_env('IMAGE_CACHE_TTL_DAYS', '30');
$cleanupMarker = $cacheDir . '/.cleanup';
if ($useCache && (!is_file($cleanupMarker) || (time() - (int) @filemtime($cleanupMarker)) > 3600)) {
    @touch($cleanupMarker);
    e3d_cache_cleanup($cacheDir, $cacheTtlDays);
}

$canResize = extension_loaded('gd')
    && function_exists('imagecreatefromstring')
    && $mime !== 'image/gif'
    && !($mime === 'image/webp' && !function_exists('imagewebp'));

/* La clave incluye el nombre del archivo: si en el ERP reemplazan la foto,
   cambia la clave y no se sirve la anterior. */
$version = substr(md5($fileName . '|' . $mime), 0, 8);
$cacheFile = $cacheDir . '/' . $mediaId . '-' . $version . ($canResize ? '-' . $width : '-orig') . '.' . $ext;

/* Servir desde caché */
if ($useCache && is_file($cacheFile) && filesize($cacheFile) > 0) {
    e3d_send_image($cacheFile);
}

/* Descargar desde el ERP */
function e3d_fetch_bytes($url)
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_TIMEOUT => 25,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_USERAGENT => 'Emblemas3D-Gallery/1.0',
        ));
        $bytes = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($bytes === false || $status < 200 || $status >= 300) {
            return false;
        }
        return $bytes;
    }
    $context = stream_context_create(array(
        'http' => array('timeout' => 25, 'user_agent' => 'Emblemas3D-Gallery/1.0'),
        'ssl' => array('verify_peer' => true, 'verify_peer_name' => true),
    ));
    $bytes = @file_get_contents($url, false, $context);
    return $bytes === false ? false : $bytes;
}

$bytes = false;
$storagePath = trim((string) e3d_env('ERP_STORAGE_PATH', ''));
if ($storagePath !== '') {
    $local = rtrim($storagePath, '/\\') . DIRECTORY_SEPARATOR . $mediaId . DIRECTORY_SEPARATOR . $fileName;
    if (is_file($local)) {
        $bytes = @file_get_contents($local);
    }
}
if ($bytes === false) {
    $base = trim((string) e3d_env('ERP_MEDIA_BASE', 'https://www.intranetemblems3d.dtw.com.mx/storage'));
    $base = rtrim($base, '/');
    if ($base !== '') {
        $bytes = e3d_fetch_bytes($base . '/' . $mediaId . '/' . rawurlencode($fileName));
    }
}

if ($bytes === false || $bytes === '') {
    e3d_log('image: no se pudo descargar la imagen ' . $mediaId . ' (' . $fileName . ')');
    e3d_image_fail();
}

$info = @getimagesizefromstring($bytes);
if (!$info || empty($info[0]) || empty($info[1])) {
    e3d_log('image: contenido no válido para ' . $mediaId);
    e3d_image_fail();
}

$saved = false;
if ($useCache) {
    if ($canResize) {
        $saved = e3d_resize_and_save($bytes, $cacheFile, $mime, $width);
    }
    if (!$saved) {
        /* Sin GD o formato no redimensionable: se guarda el original en caché */
        $cacheFile = $cacheDir . '/' . $mediaId . '-' . $version . '-orig.' . $ext;
        $saved = @file_put_contents($cacheFile, $bytes, LOCK_EX) !== false;
    }
}

if ($saved && is_file($cacheFile)) {
    e3d_send_image($cacheFile);
}

/* Sin caché (o si no se pudo guardar): se redimensiona al vuelo y se envía */
$body = $canResize ? e3d_resize_to_string($bytes, $mime, $width) : false;
if ($body === false) {
    $body = $bytes;
}
header('Content-Type: ' . $mime);
header('Content-Length: ' . strlen($body));
header('Cache-Control: public, max-age=86400');
header('X-Content-Type-Options: nosniff');
echo $body;
exit;

/* ---------- Utilidades de imagen ---------- */

function e3d_cache_cleanup($dir, $ttlDays)
{
    if ($ttlDays <= 0) {
        return;
    }
    $limit = time() - ($ttlDays * 86400);
    $files = @glob($dir . '/*.{jpg,jpeg,png,webp,gif}', GLOB_BRACE);
    if (!$files) {
        return;
    }
    foreach ($files as $file) {
        $mtime = (int) @filemtime($file);
        if ($mtime > 0 && $mtime < $limit) {
            @unlink($file);
        }
    }
}

function e3d_resize_to_string($bytes, $mime, $maxWidth)
{
    $tmp = @tempnam(sys_get_temp_dir(), 'e3dimg');
    if ($tmp === false) {
        return false;
    }
    @unlink($tmp);
    $target = $tmp . '.img';

    if (!e3d_resize_and_save($bytes, $target, $mime, $maxWidth)) {
        @unlink($target);
        return false;
    }
    $out = @file_get_contents($target);
    @unlink($target);
    return $out === false ? false : $out;
}

function e3d_resize_and_save($bytes, $target, $mime, $maxWidth)
{
    $source = @imagecreatefromstring($bytes);
    if (!$source) {
        return false;
    }
    $srcW = imagesx($source);
    $srcH = imagesy($source);
    if ($srcW < 1 || $srcH < 1) {
        imagedestroy($source);
        return false;
    }
    if ($srcW * $srcH > 42000000) {
        imagedestroy($source);
        return false;
    }

    $ratio = $srcW > $maxWidth ? $maxWidth / $srcW : 1;
    $dstW = max(1, (int) round($srcW * $ratio));
    $dstH = max(1, (int) round($srcH * $ratio));

    $dst = imagecreatetruecolor($dstW, $dstH);
    if (!$dst) {
        imagedestroy($source);
        return false;
    }

    $ok = false;
    if ($mime === 'image/png' || $mime === 'image/webp') {
        imagealphablending($dst, false);
        imagesavealpha($dst, true);
        $transparent = imagecolorallocatealpha($dst, 255, 255, 255, 127);
        imagefilledrectangle($dst, 0, 0, $dstW, $dstH, $transparent);
    } else {
        $white = imagecolorallocate($dst, 255, 255, 255);
        imagefilledrectangle($dst, 0, 0, $dstW, $dstH, $white);
    }
    imagecopyresampled($dst, $source, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);

    if ($mime === 'image/png') {
        $ok = @imagepng($dst, $target, 7);
    } elseif ($mime === 'image/webp' && function_exists('imagewebp')) {
        $ok = @imagewebp($dst, $target, 82);
    } else {
        $ok = @imagejpeg($dst, $target, 82);
    }

    imagedestroy($dst);
    imagedestroy($source);
    return (bool) $ok;
}

function e3d_send_image($file)
{
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $mimeMap = array(
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
    );
    $mime = isset($mimeMap[$ext]) ? $mimeMap[$ext] : 'application/octet-stream';

    $mtime = (int) @filemtime($file);
    $size = (int) @filesize($file);
    $etag = '"' . md5($file . '|' . $mtime . '|' . $size) . '"';

    header('Content-Type: ' . $mime);
    header('Content-Length: ' . $size);
    header('Cache-Control: public, max-age=2592000, immutable');
    header('ETag: ' . $etag);
    header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $mtime) . ' GMT');
    header('X-Content-Type-Options: nosniff');

    $ifNoneMatch = isset($_SERVER['HTTP_IF_NONE_MATCH']) ? trim($_SERVER['HTTP_IF_NONE_MATCH']) : '';
    if ($ifNoneMatch !== '' && $ifNoneMatch === $etag) {
        http_response_code(304);
        exit;
    }

    if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'HEAD') {
        exit;
    }

    readfile($file);
    exit;
}
