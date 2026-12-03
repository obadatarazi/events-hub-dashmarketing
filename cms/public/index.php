<?php
declare(strict_types=1);

/* EVENTS HUB: front controller. .htaccess sends every URL that is not a real file here. */
require __DIR__ . '/_app/bootstrap.php';
Site::handle();
