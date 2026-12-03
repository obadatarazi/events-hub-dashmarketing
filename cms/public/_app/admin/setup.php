<?php /** @var bool $hasKey */ ?>
<div class="auth">
<section class="auth-brand">
<a class="brand auth-logo-link" href="<?= e(Config::basePath()) ?>/"><img class="auth-logo" src="<?= e(Config::basePath()) ?>/assets/events-hub-logo.png" alt="EVENTS HUB by Dash Marketing" width="480" height="122"></a>
<div class="auth-hero">
<h1><?= e(__t('setup_headline')) ?></h1>
<p><?= e(__t('setup_intro')) ?></p>
<ul class="auth-points">
<li><?= Admin::icon('lock') ?><span><?= e(__t('auth_p3')) ?></span></li>
<li><?= Admin::icon('bolt') ?><span><?= e(__t('auth_p1')) ?></span></li>
</ul>
</div>
<small class="auth-foot">© <?= date('Y') ?> Dash Marketing</small>
</section>
<section class="auth-form">
<form method="post" class="auth-card">
<h2><?= e(__t('setup_title')) ?></h2>
<?php foreach (Admin::flashes() as $f) { ?><p class="flash <?= e($f['k']) ?>" role="alert"><?= e($f['m']) ?></p><?php } ?>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<?php if (!$hasKey) { ?><p class="flash err"><?= e(__t('setup_nokey')) ?></p><?php } ?>
<label class="fld"><span><?= e(__t('setup_key')) ?></span><span class="inp"><?= Admin::icon('shield') ?><input type="text" name="key" autocomplete="off" required dir="ltr"></span></label>
<label class="fld"><span><?= e(__t('email')) ?></span><span class="inp"><?= Admin::icon('mail') ?><input type="email" name="email" autocomplete="username" required dir="ltr" placeholder="name@company.com"></span></label>
<label class="fld"><span><?= e(__t('new_password')) ?></span><span class="inp"><?= Admin::icon('lock') ?><input type="password" name="password" autocomplete="new-password" minlength="12" required dir="ltr"><button type="button" class="eye" data-eye aria-label="<?= e(__t('show_password')) ?>"><?= Admin::icon('eye') ?></button></span></label>
<label class="fld"><span><?= e(__t('repeat_password')) ?></span><span class="inp"><?= Admin::icon('lock') ?><input type="password" name="password2" autocomplete="new-password" minlength="12" required dir="ltr"></span></label>
<p class="muted small"><?= e(__t('pw_rules')) ?></p>
<?php if (Config::dataIsInsideWebroot()) { ?><p class="flash warn"><?= e(__t('data_inside_warn')) ?></p><?php } ?>
<button class="btn primary lg block"><?= e(__t('setup_btn')) ?></button>
<p class="auth-lang"><a href="<?= e(Admin::url('setup', ['lang' => Admin::$lang === 'ar' ? 'en' : 'ar'])) ?>"><?= Admin::icon('globe') ?> <?= Admin::$lang === 'ar' ? 'English' : 'العربية' ?></a></p>
</form>
</section>
</div>
