<?php /** @var array $info @var bool $noindex @var string $email */ ?>
<h1><?= e(__t('nav_settings')) ?></h1>
<form method="post" class="card" action="<?= e(Admin::url('settings')) ?>">
<h2><?= e(__t('account')) ?></h2>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="account">
<div class="row3">
<label><?= e(__t('email')) ?><input type="email" name="email" value="<?= e($email) ?>" autocomplete="username" dir="ltr" required></label>
<label><?= e(__t('new_password_opt')) ?><input type="password" name="password" autocomplete="new-password" minlength="10" dir="ltr"></label>
<label><?= e(__t('repeat_password')) ?><input type="password" name="password2" autocomplete="new-password" minlength="10" dir="ltr"></label>
</div>
<label><?= e(__t('current_password')) ?><input type="password" name="current" autocomplete="current-password" dir="ltr" required><small><?= e(__t('current_help')) ?></small></label>
<p class="muted"><?= e(__t('pw_rules')) ?></p>
<button class="btn primary"><?= e(__t('save')) ?></button>
</form>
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
<h2><?= e(__t('server_info')) ?></h2>
<table class="t"><tbody>
<?php foreach ($info as $k => $v) { ?><tr><td><?= e(__t($k)) ?></td><td><?= e($v) ?></td></tr><?php } ?>
</tbody></table>
</div>
