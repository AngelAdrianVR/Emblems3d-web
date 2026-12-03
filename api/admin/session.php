<?php
/* Sesión actual del administrador */
require __DIR__ . '/../bootstrap.php';

e3d_session();

$authenticated = !empty($_SESSION['admin']);
if ($authenticated && empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(24));
}

e3d_json(array(
    'ok' => true,
    'authenticated' => $authenticated,
    'user' => $authenticated && isset($_SESSION['user']) ? $_SESSION['user'] : null,
    'csrf' => $authenticated && isset($_SESSION['csrf']) ? $_SESSION['csrf'] : null,
));
