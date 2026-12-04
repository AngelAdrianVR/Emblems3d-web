<?php
/* Marcas y familias del ERP para el panel de administración */
require __DIR__ . '/../bootstrap.php';

e3d_require_admin();

try {
    $pdo = e3d_db();
    $brands = $pdo->query("SELECT id, name FROM brands ORDER BY name ASC")->fetchAll();
    $families = $pdo->query("SELECT id, name FROM product_families ORDER BY name ASC")->fetchAll();
} catch (Throwable $e) {
    e3d_log('admin meta: ' . $e->getMessage());
    e3d_fail('No se pudo consultar el ERP.', 500, 'db_error');
}

$brandList = array();
foreach ($brands as $brand) {
    $brandList[] = array('id' => (int) $brand['id'], 'name' => $brand['name']);
}
$familyList = array();
foreach ($families as $family) {
    $familyList[] = array('id' => (int) $family['id'], 'name' => $family['name']);
}

header('Cache-Control: private, max-age=3600');
e3d_json(array(
    'ok' => true,
    'brands' => $brandList,
    'families' => $familyList,
    'maxVideoMb' => e3d_video_limit_mb(),
    'videoMimes' => array_keys(e3d_video_ext_map()),
));
