<?php
declare(strict_types=1);

/* EVENTS HUB PHP site: bootstrap. Loaded by index.php and by admin/*.php. PHP 7.4+ (8.x recommended). */

if (PHP_VERSION_ID < 70400) {
    http_response_code(500);
    exit('PHP 7.4 or newer is required.');
}

@ini_set('display_errors', '0'); // notices must never leak into pages or JSON
define('APP_DIR', __DIR__);
define('PUBLIC_DIR', dirname(__DIR__));

spl_autoload_register(static function (string $class): void {
    $file = APP_DIR . '/' . $class . '.php';
    if (preg_match('/^[A-Za-z]+$/', $class) && is_file($file)) {
        require $file;
    }
});

require_once APP_DIR . '/helpers.php';

Config::boot();
