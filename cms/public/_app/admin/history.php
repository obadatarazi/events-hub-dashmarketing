<?php /** @var array $files @var string $file @var array $entries @var array $diff @var string $sel */ ?>
<div class="bar"><h1><?= e(__t('nav_history')) ?></h1>
<span class="bar-r"><form method="post" action="<?= e(Admin::url('history')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="backup"><button class="btn"><?= e(__t('download_backup')) ?></button></form></span></div>
<p class="muted"><?= e(__t('history_help')) ?></p>
<div class="cols2">
<div class="card">
<h2><?= e(__t('files')) ?></h2>
<ul class="flist">
<?php foreach ($files as $f) { ?><li><a href="<?= e(Admin::url('history', ['file' => $f['rel']])) ?>"<?= $f['rel'] === $file ? ' class="on"' : '' ?>><code><?= e($f['rel']) ?></code><?= $f['deleted'] ? ' <span class="pill">' . e(__t('deleted')) . '</span>' : '' ?><small><?= (int) $f['n'] ?></small></a></li><?php } ?>
</ul>
</div>
<div class="card">
<?php if ($file === '') { ?><p class="muted"><?= e(__t('pick_file')) ?></p><?php } else { ?>
<h2><code><?= e($file) ?></code></h2>
<table class="t"><tbody>
<?php foreach ($entries as $en) { ?>
<tr<?= $en['id'] === $sel ? ' class="sel"' : '' ?>><td><?= e(str_replace('T', ' ', substr($en['time'], 0, 19))) ?></td><td><?= e($en['note']) ?></td>
<td class="act"><a class="btn sm" href="<?= e(Admin::url('history', ['file' => $file, 'sel' => $en['id']])) ?>"><?= e(__t('compare')) ?></a>
<form method="post" class="inl" action="<?= e(Admin::url('history')) ?>" data-confirm="<?= e(__t('confirm_restore')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="restore"><input type="hidden" name="file" value="<?= e($file) ?>"><input type="hidden" name="id" value="<?= e($en['id']) ?>"><button class="btn sm"><?= e(__t('restore')) ?></button></form></td></tr>
<?php } ?>
</tbody></table>
<?php if ($sel !== '') { ?>
<h3><?= e(__t('changes_vs_now')) ?> (<?= count($diff) ?>)</h3>
<?php if (!$diff) { ?><p class="muted"><?= e(__t('same_as_now')) ?></p><?php } else { ?>
<table class="t diff"><thead><tr><th></th><th><?= e(__t('then')) ?></th><th><?= e(__t('now')) ?></th></tr></thead><tbody>
<?php foreach (array_slice($diff, 0, 40) as $d) { ?><tr><td><code><?= e($d['path']) ?></code></td><td><?= e($d['old']) ?></td><td><?= e($d['new']) ?></td></tr><?php } ?>
</tbody></table><?php } } } ?>
</div>
</div>
