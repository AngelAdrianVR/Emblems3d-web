<?php
/* Inicio de sesión del panel de administración */
require __DIR__ . '/../bootstrap.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    e3d_fail('Método no permitido', 405, 'method');
}

e3d_session();

$now = time();
$fails = isset($_SESSION['login_fails']) && is_array($_SESSION['login_fails']) ? $_SESSION['login_fails'] : array();
$fails = array_values(array_filter($fails, function ($t) use ($now) {
    return is_int($t) && $now - $t < 600;
}));
if (count($fails) >= 8) {
    e3d_fail('Demasiados intentos. Espera unos minutos.', 429, 'too_many_attempts');
}

$body = e3d_body();
$username = isset($body['username']) ? trim((string) $body['username']) : '';
$password = isset($body['password']) ? (string) $body['password'] : '';

$expectedUser = (string) e3d_env('ADMIN_USER', 'Admin');
$expectedPass = (string) e3d_env('ADMIN_PASSWORD', 'e3d');
$passwordHash = (string) e3d_env('ADMIN_PASSWORD_HASH', '');

$userOk = hash_equals($expectedUser, $username);
$passOk = $passwordHash !== ''
    ? password_verify($password, $passwordHash)
    : hash_equals($expectedPass, $password);

if (!$userOk || !$passOk) {
    $fails[] = $now;
    $_SESSION['login_fails'] = $fails;
    usleep(400000);
    e3d_fail('Usuario o contraseña incorrectos.', 401, 'invalid_credentials');
}

session_regenerate_id(true);
$_SESSION['admin'] = true;
$_SESSION['user'] = $username;
$_SESSION['csrf'] = bin2hex(random_bytes(24));
unset($_SESSION['login_fails']);

e3d_json(array(
    'ok' => true,
    'authenticated' => true,
    'user' => $username,
    'csrf' => $_SESSION['csrf'],
));
