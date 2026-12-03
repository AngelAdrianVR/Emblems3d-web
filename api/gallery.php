<?php
/* ============================================================
   API pública de la galería — Emblemas 3D
   GET /api/gallery.php  →  categorías, marcas e imágenes
   ============================================================ */

require __DIR__ . '/bootstrap.php';

try {
    $data = e3d_read_data();
    $categories = e3d_build_catalog($data);

    $updatedAt = isset($data['updatedAt']) && $data['updatedAt'] ? (string) $data['updatedAt'] : gmdate('c');
    $etag = '"' . md5($updatedAt . '|' . count($categories)) . '"';

    header('Cache-Control: public, max-age=60');
    header('ETag: ' . $etag);

    $ifNoneMatch = isset($_SERVER['HTTP_IF_NONE_MATCH']) ? trim($_SERVER['HTTP_IF_NONE_MATCH']) : '';
    if ($ifNoneMatch !== '' && $ifNoneMatch === $etag) {
        http_response_code(304);
        exit;
    }

    $total = 0;
    foreach ($categories as $category) {
        $total += count($category['items']);
    }

    e3d_json(array(
        'ok' => true,
        'updatedAt' => $updatedAt,
        'total' => $total,
        'categories' => $categories,
    ));
} catch (Throwable $e) {
    e3d_log('gallery: ' . $e->getMessage());
    e3d_fail('No se pudo cargar la galería.', 500, 'gallery_error');
}
