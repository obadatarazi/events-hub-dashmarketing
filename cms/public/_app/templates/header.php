<?php
/** @var string $lang @var array $dict @var array $page ['kind' => home|project|page|plain, 'slug'|'id' => ...] */
$home = $page['kind'] === 'home';
$hash = static fn(string $id): string => $home ? '#' . $id : url(path_home($lang)) . '#' . $id;
$nav = $dict['header']['nav'];
$items = ['configure' => $nav['configure'], 'projects' => $nav['projects'], 'services' => $nav['services'], 'process' => $nav['process'], 'quote' => $nav['contact']];
$pathFor = static function (string $l) use ($page): string {
    if ($page['kind'] === 'project') { return path_project($l, $page['slug']); }
    if ($page['kind'] === 'page') { return path_page($l, $page['id']); }
    return path_home($l);
};
?>
<header class="header" id="top">
<div class="wrap">
<a class="logo" href="<?= e($home ? '#home' : url(path_home($lang))) ?>" aria-label="<?= e($dict['header']['logoLabel']) ?>"><?= View::render('logo') ?></a>
<nav class="nav" aria-label="<?= e($dict['header']['navLabel']) ?>">
<?php foreach ($items as $id => $label) { ?>
<a href="<?= e($hash($id)) ?>"><?= e($label) ?></a>
<?php } ?>
</nav>
<div class="lang-switch" role="group" aria-label="<?= e($dict['header']['langLabel']) ?>">
<?php foreach (['ar', 'en'] as $l) { ?>
<a<?= $l === $lang ? ' class="is-on" aria-current="true"' : '' ?> href="<?= e(url($pathFor($l))) ?>" hreflang="<?= $l ?>" lang="<?= $l ?>" title="<?= $l === 'ar' ? 'العربية' : 'English' ?>"><?= strtoupper($l) ?></a>
<?php } ?>
</div>
<a class="btn btn-primary header-cta magnetic" href="<?= e($hash('quote')) ?>"><span><?= e($dict['header']['cta']) ?></span></a>
<button class="burger" type="button" aria-label="<?= e($dict['header']['openMenu']) ?>" aria-expanded="false"><span></span><span></span><span></span></button>
</div>
<div class="nav-panel" hidden>
<?php foreach ($items as $id => $label) { ?>
<a href="<?= e($hash($id)) ?>"><?= e($label) ?></a>
<?php } ?>
<a class="btn btn-primary" href="<?= e($hash('quote')) ?>"><?= e($dict['header']['cta']) ?></a>
</div>
</header>
