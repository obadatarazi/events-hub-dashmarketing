<!DOCTYPE html>
<html lang="<?= e($lang) ?>" dir="<?= $lang === 'ar' ? 'rtl' : 'ltr' ?>">
<head>
<?= $head ?>

</head>
<body>
<div class="curtain" aria-hidden="true"><span></span><span></span><span></span></div>
<div class="cursor" aria-hidden="true"></div>
<div class="cursor-dot" aria-hidden="true"></div>
<?= $body ?>

<script>window.EVENTS_BASE=<?= json_encode(Config::basePath()) ?>;</script>
<?php if ($importMap !== '') { echo $importMap, "\n"; } ?>
<script src="<?= e(asset('vendor/gsap.min.js', true)) ?>"></script>
<script src="<?= e(asset('vendor/ScrollTrigger.min.js', true)) ?>"></script>
<script src="<?= e(asset('vendor/lenis.min.js', true)) ?>"></script>
<?php foreach ($scripts as $s) { ?>
<script <?= !empty($s['module']) ? 'type="module" ' : '' ?>src="<?= e(asset($s['src'], true)) ?>"></script>
<?php } ?>
</body>
</html>
