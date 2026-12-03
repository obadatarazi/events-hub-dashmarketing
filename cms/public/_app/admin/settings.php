<?php /** @var array $info @var bool $noindex @var string $email @var array $tfa @var array $seclog */ ?>
<h1><?= e(__t('nav_settings')) ?></h1>
<form method="post" class="card" action="<?= e(Admin::url('settings')) ?>">
<h2><?= e(__t('account')) ?></h2>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="account">
<div class="row3">
<label><?= e(__t('email')) ?><input type="email" name="email" value="<?= e($email) ?>" autocomplete="username" dir="ltr" required></label>
<label><?= e(__t('new_password_opt')) ?><input type="password" name="password" autocomplete="new-password" minlength="12" dir="ltr"></label>
<label><?= e(__t('repeat_password')) ?><input type="password" name="password2" autocomplete="new-password" minlength="12" dir="ltr"></label>
</div>
<label><?= e(__t('current_password')) ?><input type="password" name="current" autocomplete="current-password" dir="ltr" required><small><?= e(__t('current_help')) ?></small></label>
<p class="muted"><?= e(__t('pw_rules')) ?></p>
<button class="btn primary"><?= e(__t('save')) ?></button>
</form>
<section class="card" id="tfa">
<h2><?= e(__t('tfa_title')) ?> <span class="pill <?= $tfa['on'] ? 'ok' : 'warn' ?>"><?= e(__t($tfa['on'] ? 'tfa_on' : 'tfa_off')) ?></span></h2>
<p class="muted"><?= e(__t('tfa_help')) ?></p>
<?php if ($tfa['codes']) { ?>
<div class="flash warn"><div><strong><?= e(__t('tfa_codes_title')) ?></strong><br><?= e(__t('tfa_codes_help')) ?><br><code class="codes"><?= e(implode('   ', $tfa['codes'])) ?></code></div></div>
<?php } ?>
<?php if (!$tfa['on'] && $tfa['pending'] === '') { ?>
<form method="post" action="<?= e(Admin::url('settings')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="2fa_start"><button class="btn primary"><?= e(__t('tfa_setup')) ?></button></form>
<?php } elseif (!$tfa['on']) { ?>
<ol class="steps">
<li><?= e(__t('tfa_step1')) ?></li>
<li><?= e(__t('tfa_key')) ?>: <code class="codes" dir="ltr"><?= e($tfa['group']) ?></code><br><small class="muted"><?= e(__t('tfa_uri_help')) ?></small><input type="text" readonly dir="ltr" value="<?= e($tfa['uri']) ?>" data-select></li>
<li><?= e(__t('tfa_step3')) ?></li>
</ol>
<form method="post" action="<?= e(Admin::url('settings')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="2fa_enable">
<div class="row3">
<label><?= e(__t('tfa_code')) ?><input type="text" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr" required></label>
<label><?= e(__t('current_password')) ?><input type="password" name="current" autocomplete="current-password" dir="ltr" required></label>
</div>
<p class="actions"><button class="btn primary"><?= e(__t('tfa_enable')) ?></button> <button class="btn" name="act" value="2fa_cancel" formnovalidate><?= e(__t('cancel')) ?></button></p>
</form>
<?php } else { ?>
<p class="muted"><?= e(__t('tfa_left', ['n' => $tfa['left']])) ?></p>
<form method="post" action="<?= e(Admin::url('settings')) ?>" data-confirm="<?= e(__t('tfa_disable_confirm')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<div class="row3">
<label><?= e(__t('tfa_code')) ?><input type="text" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr"><small><?= e(__t('tfa_code_help')) ?></small></label>
<label><?= e(__t('current_password')) ?><input type="password" name="current" autocomplete="current-password" dir="ltr" required></label>
</div>
<p class="actions"><button class="btn" name="act" value="2fa_codes" formnovalidate><?= e(__t('tfa_new_codes')) ?></button> <button class="btn danger" name="act" value="2fa_disable"><?= e(__t('tfa_disable')) ?></button></p>
</form>
<?php } ?>
</section>
<form method="post" class="card" action="<?= e(Admin::url('settings')) ?>">
<h2><?= e(__t('search_visibility')) ?></h2>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="noindex">
<label class="chk1"><input type="checkbox" name="noindex" value="1"<?= $noindex ? ' checked' : '' ?>> <?= e(__t('noindex_label')) ?></label>
<p class="muted"><?= e(__t('noindex_help')) ?></p>
<button class="btn"><?= e(__t('save')) ?></button>
</form>
<form method="post" class="card" action="<?= e(Admin::url('settings')) ?>">
<h2><?= e(__t('maintenance')) ?></h2>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<p class="actions"><button class="btn" name="act" value="purge"><?= e(__t('clear_cache')) ?></button> <button class="btn" name="act" value="cards"><?= e(__t('rebuild_cards')) ?></button></p>
</form>
<div class="card">
<h2><?= e(__t('sec_log')) ?></h2>
<p class="muted small"><?= e(__t('sec_log_help')) ?></p>
<table class="t"><tbody>
<?php foreach ($seclog as $r) { ?><tr><td><?= e(str_replace('T', ' ', substr((string) $r['t'], 0, 16))) ?></td><td><?= e(__t('ev_' . $r['e'])) ?></td><td dir="ltr"><?= e((string) $r['ip']) ?></td></tr><?php } ?>
<?php if (!$seclog) { ?><tr><td class="muted"><?= e(__t('nothing_here')) ?></td></tr><?php } ?>
</tbody></table>
</div>
<div class="card">
<h2><?= e(__t('server_info')) ?></h2>
<table class="t"><tbody>
<?php foreach ($info as $k => $v) { ?><tr><td><?= e(__t($k)) ?></td><td><?= e($v) ?></td></tr><?php } ?>
</tbody></table>
</div>
