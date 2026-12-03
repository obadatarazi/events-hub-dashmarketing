<?php
declare(strict_types=1);

/* EVENTS HUB admin entry point: /admin/?p=<screen>. All logic lives in _app/AdminPages.php. */
require dirname(__DIR__) . '/_app/bootstrap.php';
AdminPages::run();
