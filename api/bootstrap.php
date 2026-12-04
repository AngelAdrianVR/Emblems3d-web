<?php
/* ============================================================
   Emblemas 3D — utilidades compartidas de la API (PHP 7.4+)
   ------------------------------------------------------------
   Conexión de solo lectura al ERP, sesión del administrador y
   almacenamiento del catálogo de la galería (JSON protegido).
   No se modifica ninguna tabla de la base de datos.
   ============================================================ */

ini_set('display_errors', '0');
error_reporting(E_ALL);

/* ---------- Configuración (.env) ---------- */

function e3d_env_all()
{
    static $values = null;
    if ($values !== null) {
        return $values;
    }
    $values = array();
    $file = __DIR__ . '/.env';
    if (!is_file($file)) {
        return $values;
    }
    $lines = @file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!$lines) {
        return $values;
    }
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || $line[0] === ';') {
            continue;
        }
        $pos = strpos($line, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($line, 0, $pos));
        $value = trim(substr($line, $pos + 1));
        if (strlen($value) >= 2) {
            $first = $value[0];
            $last = substr($value, -1);
            if (($first === '"' && $last === '"') || ($first === "'" && $last === "'")) {
                $value = substr($value, 1, -1);
            }
        }
        $values[$key] = $value;
    }
    return $values;
}

function e3d_env($key, $default = null)
{
    $all = e3d_env_all();
    return array_key_exists($key, $all) ? $all[$key] : $default;
}

/* ---------- Base de datos (solo lectura del ERP) ---------- */

function e3d_db()
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = e3d_env('DB_HOST', '127.0.0.1');
    $port = e3d_env('DB_PORT', '3306');
    $name = e3d_env('DB_DATABASE', '');
    $user = e3d_env('DB_USERNAME', '');
    $pass = e3d_env('DB_PASSWORD', '');
    $socket = e3d_env('DB_SOCKET', '');

    if ($name === '') {
        throw new RuntimeException('Falta DB_DATABASE en api/.env');
    }

    $dsn = $socket !== ''
        ? 'mysql:unix_socket=' . $socket . ';dbname=' . $name . ';charset=utf8mb4'
        : 'mysql:host=' . $host . ';port=' . $port . ';dbname=' . $name . ';charset=utf8mb4';

    $pdo = new PDO($dsn, $user, $pass, array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 8,
    ));
    return $pdo;
}

/* ---------- Respuestas JSON ---------- */

function e3d_json($payload, $status = 200)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function e3d_fail($message, $status = 400, $code = 'error', $extra = array())
{
    e3d_json(array_merge(array(
        'ok' => false,
        'code' => $code,
        'error' => $message,
    ), $extra), $status);
}

function e3d_body()
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return array();
    }
    if (substr($raw, 0, 3) === "\xEF\xBB\xBF") {
        $raw = substr($raw, 3);
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : array();
}

function e3d_log($message)
{
    $dir = __DIR__ . '/data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    @file_put_contents($dir . '/error.log', '[' . date('c') . '] ' . $message . PHP_EOL, FILE_APPEND);
}

/* ---------- Sesión / autenticación ---------- */

function e3d_session()
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('e3d_admin');
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params(array(
            'lifetime' => 0,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => $secure,
        ));
    } else {
        session_set_cookie_params(0, '/; samesite=Lax', '', $secure, true);
    }
    session_start();
}

function e3d_is_admin()
{
    e3d_session();
    return !empty($_SESSION['admin']);
}

function e3d_require_admin()
{
    if (!e3d_is_admin()) {
        e3d_fail('Sesión no válida. Inicia sesión de nuevo.', 401, 'unauthorized');
    }
}

function e3d_require_csrf()
{
    e3d_session();
    $token = isset($_SERVER['HTTP_X_CSRF_TOKEN']) ? $_SERVER['HTTP_X_CSRF_TOKEN'] : '';
    $expected = isset($_SESSION['csrf']) ? $_SESSION['csrf'] : '';
    if ($expected === '' || $token === '' || !hash_equals($expected, $token)) {
        e3d_fail('Token de seguridad inválido. Recarga la página.', 419, 'csrf');
    }
}

/* ---------- Almacenamiento del catálogo (JSON protegido) ---------- */

function e3d_data_dir()
{
    return __DIR__ . '/data';
}

function e3d_data_file()
{
    return e3d_data_dir() . '/gallery.php';
}

function e3d_read_data()
{
    $file = e3d_data_file();
    $empty = array('categories' => array(), 'updatedAt' => null);
    if (!is_file($file)) {
        return $empty;
    }
    $raw = @file_get_contents($file);
    if ($raw === false || $raw === '') {
        return $empty;
    }
    if (strncmp($raw, '<?php', 5) === 0) {
        $pos = strpos($raw, "\n");
        $raw = $pos === false ? '' : substr($raw, $pos + 1);
    }
    $data = json_decode($raw, true);
    if (!is_array($data) || !isset($data['categories']) || !is_array($data['categories'])) {
        return $empty;
    }
    return $data;
}

function e3d_write_data($data)
{
    $dir = e3d_data_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0775, true)) {
        throw new RuntimeException('No se pudo crear la carpeta api/data');
    }

    if (!isset($data['updatedAt'])) {
        $data['updatedAt'] = gmdate('c');
    }
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        throw new RuntimeException('No se pudo codificar el catálogo');
    }

    $file = e3d_data_file();
    $tmp = $file . '.tmp';
    $guard = "<?php http_response_code(403); exit; ?>\n";
    if (@file_put_contents($tmp, $guard . $json, LOCK_EX) === false) {
        throw new RuntimeException('No se pudo escribir el catálogo (revisa permisos de api/data)');
    }
    if (!@rename($tmp, $file)) {
        @unlink($tmp);
        throw new RuntimeException('No se pudo guardar el catálogo');
    }

    /* Copia de seguridad (máx. 20) */
    $backups = $dir . '/backups';
    if (!is_dir($backups)) {
        @mkdir($backups, 0775, true);
    }
    if (is_dir($backups)) {
        @file_put_contents($backups . '/gallery-' . date('Ymd-His') . '.php', $guard . $json, LOCK_EX);
        $old = glob($backups . '/gallery-*.php');
        if ($old && count($old) > 20) {
            sort($old);
            foreach (array_slice($old, 0, count($old) - 20) as $stale) {
                @unlink($stale);
            }
        }
    }
    return $data;
}

/* ---------- Utilidades ---------- */

function e3d_slug($text)
{
    $text = strtolower(trim((string) $text));
    if (function_exists('iconv')) {
        $converted = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
        if ($converted !== false) {
            $text = $converted;
        }
    }
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    $text = trim((string) $text, '-');
    return substr($text, 0, 60);
}

function e3d_rand_id($prefix)
{
    return $prefix . '_' . bin2hex(random_bytes(5));
}

/* ---------- Videos del panel (carpeta /videos del proyecto) ---------- */

function e3d_video_dir()
{
    return dirname(__DIR__) . '/videos';
}

function e3d_video_rel_dir($slug)
{
    return 'videos/' . $slug;
}

/** Convierte "64M", "512K" o "1G" a bytes. */
function e3d_ini_bytes($value)
{
    $value = trim((string) $value);
    if ($value === '') {
        return 0;
    }
    $unit = strtolower(substr($value, -1));
    $number = (float) $value;
    if ($unit === 'g') {
        $number *= 1024 * 1024 * 1024;
    } elseif ($unit === 'm') {
        $number *= 1024 * 1024;
    } elseif ($unit === 'k') {
        $number *= 1024;
    }
    return (int) $number;
}

/** Tamaño máximo por video (MB), limitado por la configuración de PHP. */
function e3d_video_limit_mb()
{
    $requested = (int) e3d_env('VIDEO_MAX_MB', '64');
    if ($requested < 1) {
        $requested = 1;
    }
    if ($requested > 1024) {
        $requested = 1024;
    }
    $limits = array($requested);
    $upload = e3d_ini_bytes(ini_get('upload_max_filesize'));
    if ($upload > 0) {
        $limits[] = (int) floor($upload / (1024 * 1024));
    }
    $post = e3d_ini_bytes(ini_get('post_max_size'));
    if ($post > 0) {
        $limits[] = (int) floor(($post * 0.95) / (1024 * 1024));
    }
    $limit = min($limits);
    return $limit > 0 ? $limit : 1;
}

/** Extensiones permitidas para los videos subidos. */
function e3d_video_ext_map()
{
    return array(
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
        'video/quicktime' => 'mov',
        'video/ogg' => 'ogv',
        'video/x-m4v' => 'm4v',
    );
}

/** Valida la ruta de un video guardado: videos/<slug>/<archivo> */
function e3d_video_path_ok($file)
{
    return (bool) preg_match('#^videos/[a-z0-9-]{1,60}/[A-Za-z0-9][A-Za-z0-9._-]{0,119}$#', (string) $file);
}

/**
 * Devuelve [mediaId => datos del producto] solo para imágenes de productos.
 * $refs puede ser una lista de mediaIds o de [mediaId, productId].
 */
function e3d_fetch_product_media($mediaIds)
{
    $ids = array_values(array_unique(array_filter(array_map('intval', $mediaIds))));
    $result = array();
    if (!$ids) {
        return $result;
    }
    $pdo = e3d_db();
    foreach (array_chunk($ids, 400) as $chunk) {
        $marks = implode(',', array_fill(0, count($chunk), '?'));
        $sql = "SELECT m.id AS media_id, m.model_id AS product_id, m.file_name, m.mime_type,
                       p.name, p.code, p.brand_id, p.product_family_id,
                       b.name AS brand, f.name AS family
                FROM media m
                JOIN products p ON p.id = m.model_id
                LEFT JOIN brands b ON b.id = p.brand_id
                LEFT JOIN product_families f ON f.id = p.product_family_id
                WHERE m.model_type = ?
                  AND m.mime_type LIKE 'image/%'
                  AND m.id IN ($marks)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_merge(array('App\\Models\\Product'), $chunk));
        foreach ($stmt->fetchAll() as $row) {
            $result[(int) $row['media_id']] = array(
                'mediaId' => (int) $row['media_id'],
                'productId' => (int) $row['product_id'],
                'fileName' => $row['file_name'],
                'mimeType' => $row['mime_type'],
                'name' => $row['name'],
                'code' => $row['code'],
                'brandId' => $row['brand_id'] !== null ? (int) $row['brand_id'] : null,
                'brand' => $row['brand'] !== null ? $row['brand'] : '',
                'family' => $row['family'] !== null ? $row['family'] : '',
            );
        }
    }
    return $result;
}

/**
 * Arma las categorías guardadas con los datos actuales del ERP.
 * Omite imágenes/productos que ya no existen.
 */
function e3d_build_catalog($data)
{
    $allIds = array();
    foreach ($data['categories'] as $category) {
        foreach ($category['items'] as $item) {
            if (!empty($item['mediaId'])) {
                $allIds[] = (int) $item['mediaId'];
            }
        }
    }
    $map = e3d_fetch_product_media($allIds);

    $categories = array();
    foreach ($data['categories'] as $category) {
        $items = array();
        $brands = array();
        foreach ($category['items'] as $item) {
            $mediaId = isset($item['mediaId']) ? (int) $item['mediaId'] : 0;
            if (!isset($map[$mediaId])) {
                continue;
            }
            $row = $map[$mediaId];
            $entry = array(
                'id' => isset($item['id']) ? (string) $item['id'] : ('i_' . $mediaId),
                'mediaId' => $row['mediaId'],
                'productId' => $row['productId'],
                'name' => $row['name'],
                'code' => $row['code'],
                'brand' => $row['brand'],
                'brandId' => $row['brandId'],
                'family' => $row['family'],
            );
            $items[] = $entry;

            $brandKey = $row['brandId'] !== null ? (string) $row['brandId'] : '0';
            if (!isset($brands[$brandKey])) {
                $brands[$brandKey] = array(
                    'id' => $row['brandId'],
                    'name' => $row['brand'] !== '' ? $row['brand'] : 'Sin marca',
                    'count' => 0,
                );
            }
            $brands[$brandKey]['count']++;
        }

        $brandList = array_values($brands);
        usort($brandList, function ($a, $b) {
            return strcasecmp($a['name'], $b['name']);
        });

        $videos = array();
        if (isset($category['videos']) && is_array($category['videos'])) {
            foreach ($category['videos'] as $video) {
                if (!is_array($video)) {
                    continue;
                }
                $file = isset($video['file']) ? str_replace('\\', '/', (string) $video['file']) : '';
                if (!e3d_video_path_ok($file)) {
                    continue;
                }
                $absolute = e3d_video_dir() . '/' . substr($file, strlen('videos/'));
                if (!is_file($absolute)) {
                    continue;
                }
                $videos[] = array(
                    'id' => isset($video['id']) && preg_match('/^v_[A-Za-z0-9]{4,24}$/', (string) $video['id'])
                        ? (string) $video['id']
                        : 'v_' . substr(md5($file), 0, 10),
                    'file' => $file,
                    'url' => $file,
                    'mime' => isset($video['mime']) ? (string) $video['mime'] : 'video/mp4',
                    'size' => (int) @filesize($absolute),
                    'addedAt' => isset($video['addedAt']) ? (string) $video['addedAt'] : null,
                );
            }
        }

        $categories[] = array(
            'id' => isset($category['id']) ? (string) $category['id'] : '',
            'slug' => isset($category['slug']) ? (string) $category['slug'] : '',
            'name' => isset($category['name']) && is_array($category['name'])
                ? array(
                    'es' => isset($category['name']['es']) ? (string) $category['name']['es'] : '',
                    'en' => isset($category['name']['en']) ? (string) $category['name']['en'] : '',
                )
                : array('es' => '', 'en' => ''),
            'items' => $items,
            'brands' => $brandList,
            'videos' => $videos,
        );
    }
    return $categories;
}
