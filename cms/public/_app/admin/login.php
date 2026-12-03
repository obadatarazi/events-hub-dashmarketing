<?php /** @var array $throttle */ ?>
<div class="auth">
<section class="auth-brand">
<a class="brand auth-logo-link" href="<?= e(Config::basePath()) ?>/<?= Admin::$lang === 'ar' ? '' : 'en/' ?>"><img class="auth-logo" src="<?= e(Config::basePath()) ?>/assets/events-hub-logo.png" alt="EVENTS HUB by Dash Marketing" width="480" height="122"></a>

<div class="auth-hero">
<h1><?= e(__t('auth_headline')) ?></h1>
<div class="sticker" aria-hidden="true">
<svg viewBox="0 0 120 120" width="104" height="104"><circle cx="60" cy="60" r="54" fill="#c8f169" stroke="#fff" stroke-width="6"/><circle cx="60" cy="60" r="54" fill="none" stroke="#0b0d10" stroke-opacity=".15" stroke-width="2"/><rect x="22" y="44" width="34" height="22" rx="9" fill="#0b0d10"/><rect x="64" y="44" width="34" height="22" rx="9" fill="#0b0d10"/><rect x="54" y="50" width="12" height="5" fill="#0b0d10"/><path d="M30 50l8 -3" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M36 82q24 22 48 0" fill="#fff" stroke="#0b0d10" stroke-width="5" stroke-linejoin="round"/><path d="M52 90q8 6 16 0" fill="#ff6b81"/><circle cx="26" cy="76" r="6" fill="#ff9fb0" opacity=".7"/><circle cx="94" cy="76" r="6" fill="#ff9fb0" opacity=".7"/></svg>
<span class="sticker-say"><?= e(__t('sticker_say')) ?></span>
</div>
<p class="obby-note"><span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span><span>😴 <?= e(__t('obby_tired')) ?></span></p>
<p><?= e(__t('auth_sub')) ?></p>
<ul class="auth-points">
<li><?= Admin::icon('bolt') ?><span><?= e(__t('auth_p1')) ?></span></li>
<li><?= Admin::icon('undo') ?><span><?= e(__t('auth_p2')) ?></span></li>
<li><?= Admin::icon('shield') ?><span><?= e(__t('auth_p3')) ?></span></li>
</ul>
</div>
<small class="auth-foot">© <?= date('Y') ?> Dash Marketing · <?= e(__t('fun_foot')) ?></small>
</section>
<section class="auth-form">
<div class="auth-wrap">
<div class="pal" aria-hidden="true"><svg viewBox="0 0 200 100" width="200" height="100"><defs><clipPath id="palclip"><rect width="200" height="100"/></clipPath></defs>
<g clip-path="url(#palclip)"><circle cx="100" cy="72" r="64" fill="#c8f169" stroke="#0b0d10" stroke-width="4"/>
<ellipse cx="50" cy="84" rx="10" ry="6.5" fill="#ff9fb0" opacity=".85"/><ellipse cx="150" cy="84" rx="10" ry="6.5" fill="#ff9fb0" opacity=".85"/>
<circle cx="74" cy="60" r="14" fill="#fff" stroke="#0b0d10" stroke-width="3"/><circle cx="126" cy="60" r="14" fill="#fff" stroke="#0b0d10" stroke-width="3"/>
<g class="pl"><circle cx="74" cy="60" r="6.5" fill="#0b0d10"/><circle cx="76" cy="57.5" r="2" fill="#fff"/></g><g class="pr"><circle cx="126" cy="60" r="6.5" fill="#0b0d10"/><circle cx="128" cy="57.5" r="2" fill="#fff"/></g>
<g class="lids"><path d="M60 60a14 14 0 0 1 28 0z" fill="#c8f169" stroke="#0b0d10" stroke-width="3" stroke-linejoin="round"/><path d="M112 60a14 14 0 0 1 28 0z" fill="#c8f169" stroke="#0b0d10" stroke-width="3" stroke-linejoin="round"/></g>
<path class="m-sleepy" d="M90 91q10 3 20 0" fill="none" stroke="#0b0d10" stroke-width="4" stroke-linecap="round"/><path class="m-happy" d="M84 86q16 14 32 0" fill="#fff" stroke="#0b0d10" stroke-width="4" stroke-linejoin="round"/></g>
<g class="paw pawl"><ellipse cx="40" cy="98" rx="20" ry="14" fill="#ffd9a8" stroke="#0b0d10" stroke-width="4"/><path d="M33 94v6M40 92v8M47 94v6" stroke="#0b0d10" stroke-width="2.5" stroke-linecap="round"/></g>
<g class="paw pawr"><ellipse cx="160" cy="98" rx="20" ry="14" fill="#ffd9a8" stroke="#0b0d10" stroke-width="4"/><path d="M153 94v6M160 92v8M167 94v6" stroke="#0b0d10" stroke-width="2.5" stroke-linecap="round"/></g></svg></div>
<form method="post" class="auth-card" autocomplete="on">
<h2><?= e(__t('login_title')) ?></h2>
<p class="muted"><?= e(__t('login_sub')) ?></p>
<?php foreach (Admin::flashes() as $f) { ?><p class="flash <?= e($f['k']) ?>" role="alert"><?= e($f['m']) ?></p><?php } ?>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<?php if (!empty($step2) && !$throttle['locked']) { ?>
<p class="muted"><?= e(__t('tfa_login_help')) ?></p>
<label class="fld"><span><?= e(__t('tfa_code')) ?></span>
<span class="inp"><?= Admin::icon('shield') ?><input type="text" name="code" autocomplete="one-time-code" inputmode="text" autofocus required dir="ltr" maxlength="24" placeholder="123456"></span></label>
<button class="btn primary lg block"><?= e(__t('login')) ?></button>
<p class="auth-lang"><a href="<?= e(Admin::url('login', ['cancel' => 1])) ?>"><?= e(__t('tfa_back')) ?></a></p>
<?php } elseif ($throttle['locked']) { ?>
<p class="flash err"><?= e(__t('locked', ['min' => $throttle['wait']])) ?></p>
<?php } else { ?>
<label class="fld"><span><?= e(__t('email')) ?></span>
<span class="inp"><?= Admin::icon('mail') ?><input type="email" name="email" autocomplete="username" inputmode="email" autofocus required dir="ltr" placeholder="name@company.com"></span></label>
<label class="fld"><span><?= e(__t('password')) ?></span>
<span class="inp"><?= Admin::icon('lock') ?><input type="password" name="password" autocomplete="current-password" required dir="ltr"><button type="button" class="eye" data-eye aria-label="<?= e(__t('show_password')) ?>"><?= Admin::icon('eye') ?></button></span></label>
<button class="btn primary lg block"><?= e(__t('login')) ?></button>
<?php } ?>
<?php if (empty($step2)) { ?><p class="auth-lang"><a href="<?= e(Admin::url('login', ['lang' => Admin::$lang === 'ar' ? 'en' : 'ar'])) ?>"><?= Admin::icon('globe') ?> <?= Admin::$lang === 'ar' ? 'English' : 'العربية' ?></a></p><?php } ?>
</form>
</div>
</section>
</div>
