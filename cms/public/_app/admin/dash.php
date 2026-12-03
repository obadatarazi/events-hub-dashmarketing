<?php /** @var array $stats @var array $recent */ ?>
<h1><?= e(__t('nav_dash')) ?></h1>
<p class="muted"><?= e(__t('dash_hello')) ?></p>
<div class="grid3">
<a class="card stat" href="<?= e(Admin::url('projects')) ?>"><?= Admin::icon('projects') ?><b><?= (int) $stats['projects'] ?></b><span><?= e(__t('nav_projects')) ?></span></a>
<a class="card stat" href="<?= e(Admin::url('pages')) ?>"><?= Admin::icon('pages') ?><b><?= (int) $stats['pages'] ?></b><span><?= e(__t('nav_pages')) ?></span></a>
<a class="card stat" href="<?= e(Admin::url('media')) ?>"><?= Admin::icon('media') ?><b><?= (int) $stats['uploads'] ?></b><span><?= e(__t('lib_uploads')) ?></span></a>
</div>
<div class="card">
<h2><?= e(__t('quick')) ?></h2>
<p class="actions">
<a class="btn primary" href="<?= e(Admin::url('project-new')) ?>"><?= Admin::icon('plus') ?> <?= e(__t('add_project')) ?></a>
<a class="btn" href="<?= e(Admin::url('pages', ['new' => 1])) ?>"><?= Admin::icon('plus') ?> <?= e(__t('add_page')) ?></a>
<a class="btn" href="<?= e(Admin::url('media')) ?>"><?= Admin::icon('upload') ?> <?= e(__t('upload_images')) ?></a>
<a class="btn" href="<?= e(Admin::url('site')) ?>"><?= Admin::icon('site') ?> <?= e(__t('edit_contact')) ?></a>
</p>
</div>
<div class="card">
<h2><?= e(__t('recent')) ?></h2>
<?php if (!$recent) { ?><p class="muted"><?= e(__t('nothing_here')) ?></p><?php } else { ?>
<table class="t"><tbody>
<?php foreach ($recent as $r) { ?><tr><td><?= e($r['time']) ?></td><td><code><?= e($r['file']) ?></code></td><td><?= e($r['note']) ?></td></tr><?php } ?>
</tbody></table>
<?php } ?>
</div>
<?php if ($stats['warnings']) { ?>
<div class="card warn"><h2><?= e(__t('attention')) ?></h2><ul><?php foreach ($stats['warnings'] as $w) { ?><li><?= e($w) ?></li><?php } ?></ul></div>
<?php } ?>
