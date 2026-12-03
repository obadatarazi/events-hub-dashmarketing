<?php /** @var array $brand @var array $id @var bool $gd */
$logo = is_array($id['logo']) && !empty($id['logo']['src']) ? $id['logo'] : null;
$fav = is_array($id['favicon']) && !empty($id['favicon']['base']) ? $id['favicon']['base'] : null;
?>
<div class="bar"><h1><?= e(__t('nav_identity')) ?></h1>
<span class="bar-r"><a class="btn" href="<?= e(url('/')) ?>" target="_blank" rel="noopener"><?= e(__t('view_live')) ?> ↗</a></span></div>
<p class="muted"><?= e(__t('identity_help')) ?></p>
<?php if (!$gd) { ?><p class="flash err"><?= e(__t('no_gd')) ?></p><?php } ?>
<form method="post" enctype="multipart/form-data" action="<?= e(Admin::url('identity')) ?>" class="id-form">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">

<section class="card">
<h2><?= e(__t('site_names')) ?></h2>
<div class="row3">
<label><?= e(__t('name_en')) ?><input type="text" name="name" value="<?= e($brand['name']) ?>" maxlength="90" dir="ltr" required></label>
<label><?= e(__t('name_ar')) ?><input type="text" name="name_ar" value="<?= e($brand['name_ar']) ?>" maxlength="90" dir="rtl" required></label>
<label><?= e(__t('name_short')) ?><input type="text" name="short" value="<?= e($brand['short']) ?>" maxlength="40" required><small><?= e(__t('name_short_help')) ?></small></label>
</div>
<p class="muted small"><?= e(__t('names_help')) ?></p>
</section>

<section class="card">
<h2><?= e(__t('logo')) ?></h2>
<div class="id-row">
<div class="id-prev">
<?php if ($logo) { ?>
<div class="swatch dark"><img src="<?= e(asset($logo['src'])) ?>" alt=""></div>
<div class="swatch light"><img src="<?= e(asset($logo['src'])) ?>" alt=""></div>
<?php } else { ?>
<div class="swatch dark"><?php include APP_DIR . '/templates/logo.php'; ?></div>
<?php } ?>
</div>
<div class="id-ctl">
<label><?= e(__t('upload_logo')) ?><input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label>
<p class="muted small"><?= e(__t('logo_help')) ?></p>
<?php if (!$logo) { ?><p class="muted small"><strong><?= e(__t('logo_default_note')) ?></strong></p><?php } ?>
<?php if ($logo) { ?><label class="chk1"><input type="checkbox" name="remove_logo" value="1" data-confirm-check="<?= e(__t('confirm_remove_logo')) ?>"> <?= e(__t('remove_logo')) ?></label><?php } ?>
</div>
</div>
</section>

<section class="card">
<h2><?= e(__t('site_icon')) ?></h2>
<div class="id-row">
<div class="id-prev">
<div class="tab-wrap"><div class="tab-prev"><span class="tab-ico"><img src="<?= e(asset($fav ? $fav . '-32.png' : 'favicon-32.png')) ?>" alt="" width="16" height="16"></span><span><?= e((string) (Content::ui(Admin::$lang)['meta']['title'] ?? $brand['short'])) ?></span></div><small><?= e(__t('tab_hint')) ?></small></div>
<div class="app-prev"><img src="<?= e(asset($fav ? $fav . '-192.png' : 'icon-192.png')) ?>" alt="" width="64" height="64"><small><?= e(__t('home_screen')) ?></small></div>
</div>
<div class="id-ctl">
<label><?= e(__t('upload_icon')) ?><input type="file" name="favicon" accept="image/png,image/jpeg,image/webp"></label>
<p class="muted small"><?= e(__t('icon_help')) ?></p>
<?php if ($fav) { ?><label class="chk1"><input type="checkbox" name="remove_favicon" value="1" data-confirm-check="<?= e(__t('confirm_remove_icon')) ?>"> <?= e(__t('remove_icon')) ?></label><?php } ?>
</div>
</div>
</section>

<section class="card">
<h2><?= e(__t('theme_color')) ?></h2>
<label class="chk1"><input type="color" name="theme_color" value="<?= e($id['theme_color']) ?>" class="swatch-in"><span data-clr-label>&nbsp; <?= e($id['theme_color']) ?></span></label>
<p class="muted small"><?= e(__t('theme_help')) ?></p>
</section>

<div class="savebar"><span class="state"></span><kbd class="kbd" data-kbd>Ctrl+S</kbd><button class="btn primary" type="submit" title="<?= e(__t('save_shortcut')) ?>"><?= e(__t('save')) ?></button></div>
</form>
