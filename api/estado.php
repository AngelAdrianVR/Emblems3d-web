<?php
declare(strict_types=1);

/*
  Verificación de la instalación (hosting compartido).
  ------------------------------------------------
  Abre https://tudominio.com/api/estado.php
  Añade ?json=1 para ver el resultado en JSON.

  No muestra contraseñas, tokens ni rutas absolutas: solo sí/no.
*/

header("Content-Type: " . (isset($_GET["json"]) ? "application/json" : "text/html") . "; charset=utf-8");
header("Cache-Control: no-store");
header("X-Robots-Tag: noindex, nofollow");

$ROOT = dirname(__DIR__);

function env_pairs(string $file): array
{
    $values = [];
    if (!is_readable($file)) {
        return $values;
    }
    foreach (preg_split("/\r?\n/", (string) file_get_contents($file)) as $line) {
        $line = trim($line);
        if ($line === "" || $line[0] === "#") {
            continue;
        }
        $pos = strpos($line, "=");
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($line, 0, $pos));
        $value = trim(substr($line, $pos + 1));
        $len = strlen($value);
        if ($len > 1) {
            $first = $value[0];
            $last = $value[$len - 1];
            if (($first === '"' && $last === '"') || ($first === "'" && $last === "'")) {
                $value = substr($value, 1, -1);
            }
        }
        $values[$key] = $value;
    }
    return $values;
}

function catalog_count(string $file): ?int
{
    if (!is_readable($file)) {
        return null;
    }
    $raw = (string) file_get_contents($file);
    $start = strpos($raw, "{");
    if ($start === false) {
        return null;
    }
    $data = json_decode(substr($raw, $start), true);
    if (!is_array($data)) {
        return null;
    }
    $total = 0;
    foreach (["emblems", "keychains", "plateholders", "documentholders", "items", "catalog"] as $key) {
        if (isset($data[$key]) && is_array($data[$key])) {
            $total += count($data[$key]);
        }
    }
    foreach (($data["categories"] ?? []) as $category) {
        if (isset($category["items"]) && is_array($category["items"])) {
            $total += count($category["items"]);
        }
    }
    return $total;
}

function is_loopback_host(string $host): bool
{
    return in_array(strtolower($host), ["localhost", "127.0.0.1", "::1", "[::1]"], true);
}

/**
 * Prueba de red (sin credenciales): distingue DNS roto, puerto bloqueado y
 * servidor que responde. Devuelve [ok, detalle].
 */
function tcp_check(string $host, int $port, float $timeout = 5.0): array
{
    if ($host === "") {
        return [false, "DB_HOST vacío"];
    }
    if (!filter_var($host, FILTER_VALIDATE_IP)) {
        $ip = @gethostbyname($host);
        if ($ip === $host) {
            return [false, "el host no resuelve (revisa DB_HOST)"];
        }
    }
    $errno = 0;
    $errstr = "";
    $socket = @fsockopen($host, $port, $errno, $errstr, $timeout);
    if ($socket === false) {
        $reason = $errstr !== "" ? $errstr : ("error " . $errno);
        if (is_loopback_host($host)) {
            $reason .= " · 127.0.0.1/localhost es este mismo servidor";
        }
        return [false, $reason];
    }
    fclose($socket);
    return [true, "responde en el puerto " . $port];
}

$rows = [];

$rows[] = [
    "group" => "Servidor",
    "label" => "PHP 7.4 o superior",
    "ok" => version_compare(PHP_VERSION, "7.4", ">="),
    "detail" => "PHP " . PHP_VERSION,
];

foreach (["curl" => "cURL", "gd" => "GD (miniaturas)", "pdo_mysql" => "PDO MySQL", "mbstring" => "mbstring"] as $ext => $label) {
    $rows[] = [
        "group" => "Servidor",
        "label" => "Extensión " . $label,
        "ok" => extension_loaded($ext),
        "detail" => extension_loaded($ext) ? "activa" : "actívala en cPanel → Select PHP Version",
    ];
}

$requiredFiles = [
    ".htaccess" => "Reglas de Apache (raíz)",
    "api/bootstrap.php" => "Núcleo del API",
    "api/gallery.php" => "Catálogo público",
    "api/image.php" => "Proxy de imágenes",
    "api/admin/session.php" => "Sesión del panel",
    "api/admin/login.php" => "Login del panel",
    "api/admin/data.php" => "Lectura del panel",
    "api/admin/save.php" => "Guardado del panel",
    "api/admin/products.php" => "Buscador de productos",
    "api/admin/meta.php" => "Marcas y categorías del ERP",
    "api/admin/upload-video.php" => "Subida de videos",
    "api/admin/delete-video.php" => "Borrado de videos",
    "api/chat/index.php" => "Endpoint del chat",
    "admin/index.html" => "Panel de administración",
];

$missing = 0;
foreach ($requiredFiles as $file => $label) {
    $exists = is_file($ROOT . "/" . $file);
    if (!$exists) {
        $missing++;
    }
    $rows[] = [
        "group" => "Archivos",
        "label" => $label,
        "ok" => $exists,
        "detail" => $exists ? $file : "FALTA: " . $file,
    ];
}

$apiDir = $ROOT . "/api";
$apiEnv = is_file($apiDir . "/.env");
$apiEnvValues = env_pairs($apiDir . "/.env");
$rows[] = [
    "group" => "Base de datos",
    "label" => "api/.env",
    "ok" => $apiEnv,
    "detail" => $apiEnv ? "encontrado" : "FALTA: api/.env",
];

if ($apiEnv) {
    $cacheWritable = null;
    $cacheDir = $apiDir . "/cache";
    if (!is_dir($cacheDir)) {
        $cacheWritable = @mkdir($cacheDir, 0775, true);
    } else {
        $cacheWritable = is_writable($cacheDir);
    }
    $rows[] = [
        "group" => "Base de datos",
        "label" => "Carpeta api/cache escribible",
        "ok" => (bool) $cacheWritable,
        "detail" => $cacheWritable ? "sí" : "permisos 755 en api/cache",
    ];

    $dataWritable = is_dir($apiDir . "/data") ? is_writable($apiDir . "/data") : false;
    $rows[] = [
        "group" => "Base de datos",
        "label" => "Carpeta api/data escribible",
        "ok" => $dataWritable,
        "detail" => $dataWritable ? "sí" : "permisos 755 en api/data (ahí vive gallery.php)",
    ];

    $videosDir = $ROOT . "/videos";
    $videosWritable = null;
    if (!is_dir($videosDir)) {
        $videosWritable = @mkdir($videosDir, 0775, true);
    } else {
        $videosWritable = is_writable($videosDir);
    }
    $rows[] = [
        "group" => "Base de datos",
        "label" => "Carpeta videos escribible",
        "ok" => (bool) $videosWritable,
        "detail" => $videosWritable ? "sí" : "permisos 755 en /videos (ahí se suben los videos)",
    ];

    $count = catalog_count($apiDir . "/data/gallery.php");
    $rows[] = [
        "group" => "Base de datos",
        "label" => "Catálogo guardado (api/data/gallery.php)",
        "ok" => $count !== null,
        "detail" => $count === null
            ? "todavía no existe: el panel lo crea al guardar"
            : $count . " elementos publicados",
    ];

    $dbHost = trim((string) ($apiEnvValues["DB_HOST"] ?? ""));
    if ($dbHost === "") {
        $dbHost = "127.0.0.1";
    }
    $dbPort = trim((string) ($apiEnvValues["DB_PORT"] ?? ""));
    if ($dbPort === "") {
        $dbPort = "3306";
    }
    $dbSocket = trim((string) ($apiEnvValues["DB_SOCKET"] ?? ""));
    $dbName = trim((string) ($apiEnvValues["DB_DATABASE"] ?? ""));
    $dbLocal = is_loopback_host($dbHost);

    $rows[] = [
        "group" => "Base de datos",
        "label" => "Servidor MySQL configurado",
        "ok" => true,
        "detail" => $dbSocket !== ""
            ? "socket " . $dbSocket
            : $dbHost . ":" . $dbPort . ($dbLocal ? " (este mismo servidor)" : " (servidor remoto)"),
    ];

    if ($dbSocket === "") {
        [$tcpOk, $tcpDetail] = tcp_check($dbHost, (int) $dbPort);
        $rows[] = [
            "group" => "Base de datos",
            "label" => "Alcanzar el servidor MySQL (TCP)",
            "ok" => $tcpOk,
            "detail" => $tcpDetail,
        ];
    }

    $dsn = $dbSocket !== ""
        ? "mysql:unix_socket=" . $dbSocket . ";dbname=" . $dbName . ";charset=utf8mb4"
        : "mysql:host=" . $dbHost . ";port=" . $dbPort . ";dbname=" . $dbName . ";charset=utf8mb4";
    $dbOk = false;
    $dbDetail = "";
    $products = null;
    $photos = null;
    try {
        $pdo = new PDO($dsn, $apiEnvValues["DB_USERNAME"] ?? "", $apiEnvValues["DB_PASSWORD"] ?? "", [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_TIMEOUT => 5,
        ]);
        $dbOk = true;
        $dbDetail = "conectado a " . ($dbName !== "" ? $dbName : "?");
        try {
            $products = (int) $pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
            $photos = (int) $pdo->query(
                "SELECT COUNT(*) FROM media WHERE model_type = 'App\\\\Models\\\\Product' AND mime_type LIKE 'image/%'"
            )->fetchColumn();
        } catch (Throwable $e) {
            /* El ERP no responde igual: no es fatal para el sitio. */
        }
    } catch (Throwable $e) {
        $code = (string) $e->getCode();
        if (($code === "" || $code === "HY000") && method_exists($e, "errorInfo")) {
            $info = $e->errorInfo;
            if (is_array($info) && isset($info[1]) && $info[1] !== null && $info[1] !== "") {
                $code = (string) $info[1];
            }
        }
        $hints = [
            "1045" => "credenciales rechazadas: revisa DB_USERNAME / DB_PASSWORD y, si la base está en otro servidor, autoriza la IP del sitio en cPanel → Acceso remoto a MySQL (Remote MySQL)",
            "1049" => "la base de datos no existe en ese servidor (revisa DB_DATABASE)",
            "1130" => "ese servidor MySQL no autoriza a esta IP: agrégala en cPanel → Acceso remoto a MySQL (Remote MySQL)",
            "1203" => "el servidor MySQL rechazó la conexión por límite de conexiones; intenta de nuevo",
            "2002" => $dbLocal
                ? "no hay MySQL en 127.0.0.1/localhost: si la base está en otro servidor, DB_HOST debe ser su IP o host"
                : "no se pudo abrir " . $dbHost . ":" . $dbPort . " desde este servidor (firewall o DB_PORT equivocado)",
            "2003" => "el servidor MySQL no responde en " . $dbHost . ":" . $dbPort . " (puerto cerrado o salida bloqueada)",
            "2005" => "el host de la base de datos no resuelve (revisa DB_HOST)",
            "2006" => "el servidor MySQL cerró la conexión (timeout de red o salida bloqueada)",
            "2013" => "se perdió la conexión con el servidor MySQL (timeout: revisa firewall o latencia)",
        ];
        $dbDetail = isset($hints[$code]) ? $hints[$code] : ("error SQLSTATE " . ($code !== "" ? $code : "desconocido"));
    }
    $rows[] = [
        "group" => "Base de datos",
        "label" => "Conexión MySQL del ERP",
        "ok" => $dbOk,
        "detail" => $dbDetail,
    ];
    if ($dbOk && $products !== null) {
        $rows[] = [
            "group" => "Base de datos",
            "label" => "Productos y fotos disponibles",
            "ok" => $photos > 0,
            "detail" => $products . " productos · " . $photos . " fotos",
        ];
    }
}

$serverEnv = is_file($ROOT . "/server/.env");
$chatEnv = env_pairs($ROOT . "/server/.env");
$chatKey = $chatEnv["DEEPSEEK_API_KEY"] ?? "";
$rows[] = [
    "group" => "Chat con IA",
    "label" => "server/.env",
    "ok" => $serverEnv,
    "detail" => $serverEnv ? "encontrado" : "FALTA: server/.env",
];
$rows[] = [
    "group" => "Chat con IA",
    "label" => "Token de DeepSeek",
    "ok" => $chatKey !== "",
    "detail" => $chatKey === "" ? "sin DEEPSEEK_API_KEY" : "cargado (" . strlen($chatKey) . " caracteres)",
];

$failed = 0;
foreach ($rows as $row) {
    if ($row["ok"] !== true) {
        $failed++;
    }
}

if (isset($_GET["json"])) {
    echo json_encode([
        "ok" => $failed === 0,
        "failed" => $failed,
        "missingFiles" => $missing,
        "checks" => $rows,
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

$groups = [];
foreach ($rows as $row) {
    $groups[$row["group"]][] = $row;
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Estado del servidor · Emblemas 3D</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 20px 64px; font: 15px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; background: #f5f6f8; color: #16181d; }
  main { max-width: 820px; margin: 0 auto; }
  h1 { font-size: 22px; margin: 0 0 6px; }
  p.lead { margin: 0 0 24px; color: #5b6270; }
  .verdict { border-radius: 14px; padding: 16px 18px; margin-bottom: 24px; font-weight: 600; }
  .verdict.ok { background: #e6f7ee; color: #0d6b3f; border: 1px solid #b7e6cd; }
  .verdict.bad { background: #fdeaea; color: #9c1d1d; border: 1px solid #f3c2c2; }
  section { background: #fff; border: 1px solid #e3e6ec; border-radius: 16px; padding: 6px 18px 14px; margin-bottom: 16px; }
  h2 { font-size: 13px; letter-spacing: .12em; text-transform: uppercase; color: #6b7280; margin: 16px 0 8px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 9px 0; border-top: 1px solid #eef0f4; vertical-align: top; }
  tr:first-child td { border-top: 0; }
  td.mark { width: 28px; font-size: 16px; }
  td.detail { color: #5b6270; font-size: 13px; text-align: right; padding-left: 16px; }
  code { font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; background: #f1f2f6; padding: 1px 5px; border-radius: 5px; }
  .hint { margin-top: 20px; color: #5b6270; font-size: 13px; }
  @media (prefers-color-scheme: dark) {
    body { background: #14161a; color: #e9ecf1; }
    section { background: #1c1f25; border-color: #2b3040; }
    td { border-color: #2b3040; }
    td.detail, p.lead, .hint { color: #a2a9b8; }
    code { background: #262b36; }
    .verdict.ok { background: #123024; color: #8fe3b6; border-color: #1e4a37; }
    .verdict.bad { background: #3a1a1a; color: #f4a7a7; border-color: #5d2a2a; }
  }
</style>
</head>
<body>
<main>
  <h1>Estado del servidor</h1>
  <p class="lead">Verificación de archivos, base de datos y chat. No muestra contraseñas ni tokens.</p>
  <div class="verdict <?php echo $failed === 0 ? "ok" : "bad"; ?>">
    <?php if ($failed === 0): ?>
      Todo en orden: <?php echo count($rows); ?> comprobaciones correctas.
    <?php else: ?>
      <?php echo $failed; ?> de <?php echo count($rows); ?> comprobaciones con problemas<?php echo $missing > 0 ? " (" . $missing . " archivos sin subir)" : ""; ?>.
    <?php endif; ?>
  </div>
  <?php foreach ($groups as $group => $items): ?>
  <section>
    <h2><?php echo htmlspecialchars($group, ENT_QUOTES, "UTF-8"); ?></h2>
    <table>
      <?php foreach ($items as $item): ?>
      <tr>
        <td class="mark"><?php echo $item["ok"] === true ? "✅" : "❌"; ?></td>
        <td><?php echo htmlspecialchars($item["label"], ENT_QUOTES, "UTF-8"); ?></td>
        <td class="detail"><?php echo htmlspecialchars((string) $item["detail"], ENT_QUOTES, "UTF-8"); ?></td>
      </tr>
      <?php endforeach; ?>
    </table>
  </section>
  <?php endforeach; ?>
  <p class="hint">
    Si falta el API completo, sube la carpeta <code>api/</code> y <code>server/.env</code> a
    <code>public_html</code>. Después borra la caché del navegador (Ctrl + F5) y vuelve a abrir el panel.
    También puedes ver este resultado como JSON con <code>?json=1</code>.
  </p>
</main>
</body>
</html>
