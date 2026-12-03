<?php /** @var array $projects (slug => raw) */ ?>
<div class="bar"><h1><?= e(__t('nav_projects')) ?></h1><span class="bar-r"><a class="btn primary" href="<?= e(Admin::url('project-new')) ?>">+ <?= e(__t('add_project')) ?></a></span></div>
<p class="muted"><?= e(__t('projects_help')) ?></p>
<table class="t list" data-sortable="projects" data-order-url="<?= e(Admin::url('projects')) ?>">
<thead><tr><th class="g"></th><th></th><th><?= e(__t('title')) ?></th><th><?= e(__t('status')) ?></th><th><?= e(__t('published')) ?></th><th></th></tr></thead>
<tbody>
<?php foreach ($projects as $slug => $p) { $img = $p['en']['card']['image']['src'] ?? ''; ?>
<tr data-id="<?= e($slug) ?>">
<td class="g"><span class="grip" data-grip title="<?= e(__t('drag_hint')) ?>"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span></td>
<td class="thumb"><?php if ($img !== '') { ?><img src="<?= e(asset($img)) ?>" alt="" loading="lazy"><?php } ?></td>
<td><a href="<?= e(Admin::url('project', ['slug' => $slug])) ?>"><b><?= e(plain($p[Admin::$lang]['card']['title'] ?? $slug)) ?></b></a><br><small class="muted"><code>/projects/<?= e($slug) ?>/</code></small></td>
<td><?= ($p['status'] ?? '') === 'proposed' ? e(__t('st_proposed')) : e(__t('st_done')) ?></td>
<td><?= !empty($p['published']) ? '<span class="pill ok">' . e(__t('live')) . '</span>' : '<span class="pill">' . e(__t('hidden')) . '</span>' ?></td>
<td class="act">
<form method="post" action="<?= e(Admin::url('projects')) ?>" class="inl"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="slug" value="<?= e($slug) ?>">
<button class="btn sm" name="act" value="toggle"><?= e(!empty($p['published']) ? __t('hide') : __t('publish')) ?></button>
<a class="btn sm" href="<?= e(Admin::url('project', ['slug' => $slug])) ?>"><?= e(__t('edit')) ?></a>
</form>
<details class="del"><summary class="btn sm danger"><?= e(__t('delete')) ?></summary>
<form method="post" action="<?= e(Admin::url('projects')) ?>" class="card" data-confirm="<?= e(__t('confirm_delete')) ?>">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="delete"><input type="hidden" name="slug" value="<?= e($slug) ?>">
<p><?= e(__t('delete_project_help')) ?></p><button class="btn danger"><?= e(__t('delete_confirm_btn')) ?></button>
</form></details>
</td>
</tr>
<?php } ?>
</tbody></table>
