<?php
/* Cierre de sesión del panel de administración */
require __DIR__ . '/../bootstrap.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    e3d_fail('Método no permitido', 405, 'method');
}

e3d_require_admin();
e3d_require_csrf();

$_SESSION = array();
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
}
session_destroy();

e3d_json(array('ok' => true));
