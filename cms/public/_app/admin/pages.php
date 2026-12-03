<?php /** @var array $pages (id => raw) @var bool $showNew @var array $targets */ ?>
<div class="bar"><h1><?= e(__t('nav_pages')) ?></h1><span class="bar-r"><a class="btn primary" href="<?= e(Admin::url('pages', ['new' => 1])) ?>">+ <?= e(__t('add_page')) ?></a></span></div>
<p class="muted"><?= e(__t('pages_help')) ?></p>
<?php if ($showNew) { ?>
<form method="post" class="card" action="<?= e(Admin::url('pages')) ?>">
<h2><?= e(__t('add_page')) ?></h2>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="create">
<div class="row3">
<label><?= e(__t('slug')) ?><input name="id" pattern="[a-z0-9][a-z0-9-]{1,60}" required placeholder="exhibition-stands-dubai"><small><?= e(__t('slug_help')) ?></small></label>
<label><?= e(__t('title_en')) ?><input name="title_en" required></label>
<label><?= e(__t('title_ar')) ?><input name="title_ar" dir="rtl" required></label>
</div>
<button class="btn primary"><?= e(__t('create')) ?></button>
</form>
<?php } ?>
<table class="t list" data-sortable="pages" data-order-url="<?= e(Admin::url('pages')) ?>">
<thead><tr><th class="g"></th><th><?= e(__t('title')) ?></th><th><?= e(__t('slug')) ?></th><th><?= e(__t('published')) ?></th><th></th></tr></thead>
<tbody>
<?php foreach ($pages as $id => $p) { ?>
<tr data-id="<?= e($id) ?>">
<td class="g"><span class="grip" data-grip title="<?= e(__t('drag_hint')) ?>"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span></td>
<td><a href="<?= e(Admin::url('page', ['id' => $id])) ?>"><b><?= e($p['nav_title'][Admin::$lang] ?? $id) ?></b></a><br><small class="muted"><?= e($p['nav_title'][Admin::$lang === 'ar' ? 'en' : 'ar'] ?? '') ?></small></td>
<td><code>/<?= e($id) ?>/</code></td>
<td><?= !empty($p['published']) ? '<span class="pill ok">' . e(__t('live')) . '</span>' : '<span class="pill">' . e(__t('hidden')) . '</span>' ?></td>
<td class="act">
<form method="post" action="<?= e(Admin::url('pages')) ?>" class="inl"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="id" value="<?= e($id) ?>">
<button class="btn sm" name="act" value="toggle"><?= e(!empty($p['published']) ? __t('hide') : __t('publish')) ?></button>
<a class="btn sm" href="<?= e(Admin::url('page', ['id' => $id])) ?>"><?= e(__t('edit')) ?></a>
</form>
<details class="del"><summary class="btn sm danger"><?= e(__t('delete')) ?></summary>
<form method="post" action="<?= e(Admin::url('pages')) ?>" class="card" data-confirm="<?= e(__t('confirm_delete')) ?>">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="delete"><input type="hidden" name="id" value="<?= e($id) ?>">
<p><?= e(__t('delete_page_help')) ?></p>
<label><?= e(__t('redirect_to')) ?>
<select name="redirect"><option value="/"><?= e(__t('home')) ?></option>
<?php foreach ($targets as $tid => $tt) { if ($tid !== $id) { ?><option value="/<?= e($tid) ?>/"><?= e($tt) ?></option><?php } } ?></select></label>
<button class="btn danger"><?= e(__t('delete_confirm_btn')) ?></button>
</form></details>
</td>
</tr>
<?php } ?>
</tbody></table>
