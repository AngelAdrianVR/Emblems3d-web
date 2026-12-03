<?php
/* Catálogo completo para el panel de administración */
require __DIR__ . '/../bootstrap.php';

e3d_require_admin();

$diagnostics = array(
    'db' => true,
    'php' => PHP_VERSION,
    'gd' => extension_loaded('gd'),
    'mediaBase' => (string) e3d_env('ERP_MEDIA_BASE', 'https://www.intranetemblems3d.dtw.com.mx/storage'),
    'writable' => is_writable(e3d_data_dir()),
);

try {
    e3d_db();
} catch (Throwable $e) {
    e3d_log('admin data db: ' . $e->getMessage());
    $diagnostics['db'] = false;
    e3d_fail('No se pudo conectar a la base de datos del ERP. Revisa api/.env.', 500, 'db_error', array('diagnostics' => $diagnostics));
}

try {
    $data = e3d_read_data();
    $categories = e3d_build_catalog($data);
    $total = 0;
    foreach ($categories as $category) {
        $total += count($category['items']);
    }

    e3d_json(array(
        'ok' => true,
        'updatedAt' => isset($data['updatedAt']) ? $data['updatedAt'] : null,
        'categories' => $categories,
        'stats' => array(
            'categories' => count($categories),
            'items' => $total,
        ),
        'diagnostics' => $diagnostics,
    ));
} catch (Throwable $e) {
    e3d_log('admin data: ' . $e->getMessage());
    e3d_fail('No se pudo leer el catálogo guardado.', 500, 'data_error', array('diagnostics' => $diagnostics));
}
