<?php
/** @var string $content @var string $title @var bool $bare */
$ar = Admin::$lang === 'ar';
$cur = (string) ($_GET['p'] ?? 'dash');
// WordPress-style menu: group => [icon, label, routes that belong to it, sub-items [label, page, query]]
$menu = [
    'dash' => ['dash', 'nav_dash', ['dash'], []],
    'projects' => ['projects', 'nav_projects', ['projects', 'project', 'project-new'], [['all_projects', 'projects', []], ['add_project', 'project-new', []]]],
    'pages' => ['pages', 'nav_pages', ['pages', 'page'], [['all_pages', 'pages', []], ['add_page', 'pages', ['new' => 1]]]],
    'media' => ['media', 'nav_media', ['media'], [['lib_uploads', 'media', []], ['lib_photos', 'media', ['tab' => 'photos']]]],
    'appearance' => ['palette', 'nav_appearance', ['identity', 'ui'], [['nav_identity', 'identity', []], ['nav_ui', 'ui', []]]],
    'seo' => ['search', 'nav_seo', ['seo'], [['seo_overview', 'seo', []], ['seo_connect', 'seo', ['tab' => 'connect']]]],
    'settings' => ['settings', 'nav_settings', ['site', 'settings'], [['nav_site', 'site', []], ['nav_account', 'settings', []]]],
    'tools' => ['history', 'nav_history', ['history'], []],
];
$curGroup = 'dash';
foreach ($menu as $g => $m) {
    if (in_array($cur, $m[2], true)) { $curGroup = $g; }
}
$base = Config::basePath();
$adminCss = $base . '/admin/admin.css?v=' . (int) @filemtime(PUBLIC_DIR . '/admin/admin.css');
$adminJs = $base . '/admin/admin.js?v=' . (int) @filemtime(PUBLIC_DIR . '/admin/admin.js');
?>
<!DOCTYPE html>
<html lang="<?= $ar ? 'ar' : 'en' ?>" dir="<?= $ar ? 'rtl' : 'ltr' ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title><?= e(($title !== '' ? $title . ' · ' : '') . 'EVENTS HUB admin') ?></title>
<link rel="icon" href="<?= e($base) ?>/assets/favicon-32.png">
<link rel="stylesheet" href="<?= e($adminCss) ?>">
</head>
<body data-csrf="<?= e(Admin::csrf()) ?>" data-base="<?= e($base) ?>" data-admin="<?= e(Admin::url()) ?>" data-lang="<?= Admin::$lang ?>"
 data-i18n="<?= e(json_encode(['saving' => __t('saving'), 'saved' => __t('saved'), 'unsaved' => __t('unsaved'), 'confirm_delete' => __t('confirm_delete'), 'choose_image' => __t('choose_image'), 'uploading' => __t('uploading'), 'upload_new' => __t('upload_new'), 'library' => __t('lib_uploads'), 'photos' => __t('lib_photos'), 'close' => __t('close'), 'use' => __t('use_image'), 'chars' => __t('chars'), 'link_prompt' => __t('link_prompt'), 'err' => __t('err_generic'), 'nothing' => __t('nothing_here'), 'cancel' => __t('cancel'), 'delete' => __t('delete'), 'confirm_title' => __t('confirm_title'), 'order_saved' => __t('order_saved'), 'leave_title' => __t('leave_title'), 'leave_msg' => __t('leave_msg'), 'leave_ok' => __t('leave_ok'), 'leave_stay' => __t('leave_stay'), 'choose_file' => __t('choose_file'), 'choose_files' => __t('choose_files'), 'no_file' => __t('no_file'), 'n_files' => __t('n_files'), 'field_required' => __t('field_required'), 'field_invalid' => __t('field_invalid'), 'fix_fields' => __t('fix_fields'), 'pick_color' => __t('pick_color'), 'dismiss' => __t('dismiss'), 'side_collapse' => __t('side_collapse'), 'side_expand' => __t('side_expand'), 'link_title' => __t('link_title'), 'link_ok' => __t('link_ok'), 'link_bad' => __t('link_bad'), 'num_up' => __t('num_up'), 'num_down' => __t('num_down'), 'today' => __t('today'), 'clear' => __t('clear')], JSON_UNESCAPED_UNICODE)) ?>">
<?php if ($bare) { ?>
<?php foreach (Admin::flashes() as $f) { ?><p class="flash toast <?= e($f['k']) ?>" role="status"><?= e($f['m']) ?></p><?php } ?>
<?= $content ?>
<?php } else { ?>
<div class="shell">
<header class="topbar">
<button type="button" class="ico-btn" data-menu aria-label="Menu"><?= Admin::icon('menu') ?></button>
<a class="brand sm" href="<?= e(Admin::url()) ?>"><span>EVENTS</span> HUB</a>
</header>
<aside class="side" id="side">
<div class="side-top"><a class="brand" href="<?= e(Admin::url()) ?>"><span>EVENTS</span> HUB<small><?= e(__t('admin')) ?></small></a><button type="button" class="side-tog" data-side-toggle aria-label="<?= e(__t('side_collapse')) ?>" title="<?= e(__t('side_collapse')) ?>"><?= Admin::icon('panel') ?></button></div>
<nav>
<?php foreach ($menu as $g => [$icon, $label, $routes, $items]) { $open = $g === $curGroup; $first = $items ? $items[0] : [null, $routes[0], []]; ?>
<div class="mg<?= $open ? ' open' : '' ?>">
<a class="mg-h<?= $open ? ' on' : '' ?>" href="<?= e(Admin::url($first[1] === 'dash' ? '' : $first[1], $first[2])) ?>"<?= $open ? ' aria-current="page"' : '' ?>><?= Admin::icon($icon) ?><span><?= e(__t($label)) ?></span><?php if ($items) { ?><i class="chev" aria-hidden="true"></i><?php } ?></a>
<?php if ($items && $open) { ?><div class="mg-sub"><?php foreach ($items as [$sl, $sp, $sq]) { $sel = $cur === $sp; foreach ($sq as $qk => $qv) { $sel = $sel && (string) ($_GET[$qk] ?? '') === (string) $qv; } if (!$sq) { $sel = $sel && !isset($_GET['new']) && ($_GET['tab'] ?? '') === ''; } ?><a href="<?= e(Admin::url($sp, $sq)) ?>"<?= $sel ? ' class="on"' : '' ?>><?= e(__t($sl)) ?></a><?php } ?></div><?php } ?>
</div>
<?php } ?>
</nav>
<div class="side-foot">
<a class="plain" href="<?= e($base) ?>/<?= $ar ? '' : 'en/' ?>" target="_blank" rel="noopener"><?= Admin::icon('external') ?><span><?= e(__t('view_site')) ?></span></a>
<a class="plain" href="<?= e(Admin::url($_GET['p'] ?? '', array_merge($_GET, ['lang' => $ar ? 'en' : 'ar']) + [])) ?>"><?= Admin::icon('globe') ?><span><?= $ar ? 'English' : 'العربية' ?></span></a>
<form method="post" action="<?= e(Admin::url('logout')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><button class="plain"><?= Admin::icon('logout') ?><span><?= e(__t('logout')) ?></span></button></form>
<div class="who"><span class="avatar"><?= e(strtoupper(substr(Admin::email(), 0, 1))) ?></span><span class="who-t"><?= e(Admin::email()) ?></span></div>
</div>
</aside>
<div class="scrim" data-menu></div>
<main class="main">
<?php foreach (Admin::flashes() as $f) { ?><p class="flash <?= e($f['k']) ?>" role="status"><?= e($f['m']) ?></p><?php } ?>
<?= $content ?>
</main>
</div>
<?php } ?>
<script src="<?= e($adminJs) ?>" defer></script>
</body>
</html>
