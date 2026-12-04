<?php
/* Guardado del catálogo (categorías + imágenes seleccionadas) */
require __DIR__ . '/../bootstrap.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    e3d_fail('Método no permitido', 405, 'method');
}

e3d_require_admin();
e3d_require_csrf();

$body = e3d_body();
$input = isset($body['categories']) && is_array($body['categories']) ? $body['categories'] : null;
if ($input === null) {
    e3d_fail('Formato inválido: falta el arreglo de categorías.', 422, 'invalid');
}
if (count($input) > 80) {
    e3d_fail('Demasiadas categorías (máximo 80).', 422, 'too_many_categories');
}

$clean = array();
$slugs = array();
$totalItems = 0;
$videoExtMap = e3d_video_ext_map();

/* Videos ya guardados: se conservan si un cliente antiguo no envía el campo */
$previousVideos = array();
try {
    $previousData = e3d_read_data();
    foreach ($previousData['categories'] as $previousCategory) {
        $previousId = isset($previousCategory['id']) ? (string) $previousCategory['id'] : '';
        if ($previousId === '') {
            continue;
        }
        $previousVideos[$previousId] = isset($previousCategory['videos']) && is_array($previousCategory['videos'])
            ? $previousCategory['videos']
            : array();
    }
} catch (Throwable $e) {
    $previousVideos = array();
}

foreach ($input as $category) {
    if (!is_array($category)) {
        continue;
    }
    $nameEs = '';
    $nameEn = '';
    if (isset($category['name']) && is_array($category['name'])) {
        $nameEs = isset($category['name']['es']) ? trim((string) $category['name']['es']) : '';
        $nameEn = isset($category['name']['en']) ? trim((string) $category['name']['en']) : '';
    }
    if ($nameEs === '' && $nameEn === '') {
        continue;
    }
    if ($nameEs === '') {
        $nameEs = $nameEn;
    }
    if ($nameEn === '') {
        $nameEn = $nameEs;
    }
    $nameEs = function_exists('mb_substr') ? mb_substr($nameEs, 0, 120) : substr($nameEs, 0, 120);
    $nameEn = function_exists('mb_substr') ? mb_substr($nameEn, 0, 120) : substr($nameEn, 0, 120);

    $slug = e3d_slug(isset($category['slug']) ? (string) $category['slug'] : '');
    if ($slug === '') {
        $slug = e3d_slug($nameEs);
    }
    if ($slug === '') {
        $slug = 'categoria';
    }
    $base = $slug;
    $n = 2;
    while (isset($slugs[$slug])) {
        $slug = $base . '-' . $n;
        $n++;
    }
    $slugs[$slug] = true;

    $id = isset($category['id']) ? (string) $category['id'] : '';
    if (!preg_match('/^c_[A-Za-z0-9]{4,24}$/', $id)) {
        $id = e3d_rand_id('c');
    }

    $items = array();
    $seen = array();
    if (isset($category['items']) && is_array($category['items'])) {
        foreach ($category['items'] as $item) {
            if (!is_array($item)) {
                continue;
            }
            $mediaId = isset($item['mediaId']) ? (int) $item['mediaId'] : 0;
            $productId = isset($item['productId']) ? (int) $item['productId'] : 0;
            if ($mediaId <= 0 || isset($seen[$mediaId])) {
                continue;
            }
            $seen[$mediaId] = true;
            $itemId = isset($item['id']) ? (string) $item['id'] : '';
            if (!preg_match('/^i_[A-Za-z0-9]{4,24}$/', $itemId)) {
                $itemId = e3d_rand_id('i');
            }
            $items[] = array(
                'id' => $itemId,
                'mediaId' => $mediaId,
                'productId' => $productId,
            );
        }
    }

    $totalItems += count($items);

    /* Videos de la categoría: solo rutas dentro de /videos/ que existan en disco */
    $videos = array();
    $seenVideos = array();
    $videoInput = array();
    if (array_key_exists('videos', $category) && is_array($category['videos'])) {
        $videoInput = $category['videos'];
    } elseif (!array_key_exists('videos', $category) && isset($previousVideos[$id])) {
        $videoInput = $previousVideos[$id];
    }
    if (is_array($videoInput)) {
        foreach ($videoInput as $video) {
            if (!is_array($video) || count($videos) >= 60) {
                continue;
            }
            $file = isset($video['file']) ? str_replace('\\', '/', trim((string) $video['file'])) : '';
            if (!e3d_video_path_ok($file) || isset($seenVideos[$file])) {
                continue;
            }
            $absolute = e3d_video_dir() . '/' . substr($file, strlen('videos/'));
            if (!is_file($absolute)) {
                continue;
            }
            $seenVideos[$file] = true;
            $videoId = isset($video['id']) ? (string) $video['id'] : '';
            if (!preg_match('/^v_[A-Za-z0-9]{4,24}$/', $videoId)) {
                $videoId = e3d_rand_id('v');
            }
            $mime = isset($video['mime']) ? (string) $video['mime'] : 'video/mp4';
            if (!isset($videoExtMap[$mime])) {
                $mime = 'video/mp4';
            }
            $videos[] = array(
                'id' => $videoId,
                'file' => $file,
                'mime' => $mime,
                'size' => (int) @filesize($absolute),
                'addedAt' => isset($video['addedAt']) ? (string) $video['addedAt'] : gmdate('c'),
            );
        }
    }

    $clean[] = array(
        'id' => $id,
        'slug' => $slug,
        'name' => array('es' => $nameEs, 'en' => $nameEn),
        'items' => $items,
        'videos' => $videos,
    );
}

if ($totalItems > 6000) {
    e3d_fail('Demasiadas imágenes en la galería (máximo 6000).', 422, 'too_many_items');
}

/* Verificar que las imágenes existan y sean de productos */
$mediaIds = array();
foreach ($clean as $category) {
    foreach ($category['items'] as $item) {
        $mediaIds[] = $item['mediaId'];
    }
}

try {
    $map = e3d_fetch_product_media($mediaIds);
} catch (Throwable $e) {
    e3d_log('admin save db: ' . $e->getMessage());
    e3d_fail('No se pudo conectar a la base de datos del ERP.', 500, 'db_error');
}

$validItems = 0;
$final = array();
foreach ($clean as $category) {
    $items = array();
    foreach ($category['items'] as $item) {
        $mediaId = (int) $item['mediaId'];
        if (!isset($map[$mediaId])) {
            continue;
        }
        $items[] = array(
            'id' => $item['id'],
            'mediaId' => $mediaId,
            'productId' => (int) $map[$mediaId]['productId'],
        );
    }
    $validItems += count($items);
    $category['items'] = $items;
    $final[] = $category;
}

try {
    $data = array(
        'categories' => $final,
        'updatedAt' => gmdate('c'),
    );
    e3d_write_data($data);
} catch (Throwable $e) {
    e3d_log('admin save: ' . $e->getMessage());
    e3d_fail('No se pudo guardar el catálogo. ' . $e->getMessage(), 500, 'save_error');
}

e3d_json(array(
    'ok' => true,
    'updatedAt' => $data['updatedAt'],
    'stats' => array(
        'categories' => count($final),
        'items' => $validItems,
    ),
));
