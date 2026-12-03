<?php
/* Buscador de imágenes de productos del ERP (nombre o código) */
require __DIR__ . '/../bootstrap.php';

e3d_require_admin();

$q = isset($_GET['q']) ? trim((string) $_GET['q']) : '';
if (function_exists('mb_substr')) {
    $q = mb_substr($q, 0, 120);
} else {
    $q = substr($q, 0, 120);
}
$brandId = isset($_GET['brand']) ? (int) $_GET['brand'] : 0;
$familyId = isset($_GET['family']) ? (int) $_GET['family'] : 0;
$page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
$page = min($page, 400);
$perPage = 24;
$offset = ($page - 1) * $perPage;

$where = array("m.model_type = ?", "m.mime_type LIKE 'image/%'", 'p.archived_at IS NULL');
$params = array('App\\Models\\Product');

if ($q !== '') {
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $where[] = '(p.name LIKE ? OR p.code LIKE ?)';
    $params[] = $like;
    $params[] = $like;
}
if ($brandId > 0) {
    $where[] = 'p.brand_id = ?';
    $params[] = $brandId;
}
if ($familyId > 0) {
    $where[] = 'p.product_family_id = ?';
    $params[] = $familyId;
}

$whereSql = implode(' AND ', $where);

try {
    $pdo = e3d_db();

    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM media m JOIN products p ON p.id = m.model_id WHERE $whereSql");
    $countStmt->execute($params);
    $total = (int) $countStmt->fetchColumn();

    $order = 'p.updated_at DESC, m.id DESC';
    $listParams = $params;
    if ($q !== '') {
        /* El código exacto aparece primero */
        $order = '(p.code = ?) DESC, ' . $order;
        $listParams[] = $q;
    }

    $sql = "SELECT m.id AS media_id, m.model_id AS product_id, m.file_name, m.mime_type,
                   p.name, p.code, p.brand_id, p.product_family_id,
                   b.name AS brand, f.name AS family
            FROM media m
            JOIN products p ON p.id = m.model_id
            LEFT JOIN brands b ON b.id = p.brand_id
            LEFT JOIN product_families f ON f.id = p.product_family_id
            WHERE $whereSql
            ORDER BY $order
            LIMIT ? OFFSET ?";

    $stmt = $pdo->prepare($sql);
    $index = 1;
    foreach ($listParams as $value) {
        $stmt->bindValue($index, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
        $index++;
    }
    $stmt->bindValue($index, $perPage, PDO::PARAM_INT);
    $stmt->bindValue($index + 1, $offset, PDO::PARAM_INT);
    $stmt->execute();

    $items = array();
    foreach ($stmt->fetchAll() as $row) {
        $items[] = array(
            'mediaId' => (int) $row['media_id'],
            'productId' => (int) $row['product_id'],
            'name' => $row['name'],
            'code' => $row['code'],
            'brandId' => $row['brand_id'] !== null ? (int) $row['brand_id'] : null,
            'brand' => $row['brand'] !== null ? $row['brand'] : '',
            'family' => $row['family'] !== null ? $row['family'] : '',
            'mimeType' => $row['mime_type'],
        );
    }
} catch (Throwable $e) {
    e3d_log('admin products: ' . $e->getMessage());
    e3d_fail('No se pudo consultar los productos del ERP.', 500, 'db_error');
}

e3d_json(array(
    'ok' => true,
    'query' => $q,
    'brand' => $brandId,
    'family' => $familyId,
    'page' => $page,
    'perPage' => $perPage,
    'total' => $total,
    'pages' => (int) ceil($total / $perPage),
    'items' => $items,
));
