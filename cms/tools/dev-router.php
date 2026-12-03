<?php
/* Local dev router for `php -S`. Serves cms/public under /events/ like Hostinger does.
   Start with: cms/tools/dev.sh */
$uri = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$root = $_SERVER['DOCUMENT_ROOT'];
if (preg_match('#^/events/(_app|_seed|_data|_tmp)(/|$)#', $uri)) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
if (preg_match('#^/events/admin(/.*)?$#', $uri, $m)) {
    $rel = $m[1] ?? '/';
    $file = $root . '/events/admin' . ($rel === '/' || $rel === '' ? '/index.php' : $rel);
    if (is_file($file) && substr($file, -4) === '.php') {
        $_SERVER['SCRIPT_NAME'] = '/events/admin' . ($rel === '/' || $rel === '' ? '/index.php' : $rel);
        require $file;
        return true;
    }
    if (is_file($file)) {
        return false;
    }
}
if ($uri !== '/' && is_file($root . $uri)) {
    return false;
}
$_SERVER['SCRIPT_NAME'] = '/events/index.php';
require $root . '/events/index.php';
return true;
