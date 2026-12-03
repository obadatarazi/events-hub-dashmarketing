<?php
/** @var string $heading @var string $treeHtml @var string $action @var string $back @var array $extra (optional 'before' html, 'after' html, 'history' rel) */
?>
<div class="bar">
<h1><?= e($heading) ?></h1>
<span class="bar-r">
<button type="button" class="btn" data-fold="all"><?= e(__t('collapse_all')) ?></button><button type="button" class="btn" data-fold="none"><?= e(__t('expand_all')) ?></button>
<?php if (!empty($extra['preview'])) { ?><button type="button" class="btn pv-toggle" data-pv-toggle aria-pressed="false"><?= Admin::icon('eye') ?> <?= e(__t('live_preview')) ?></button><?php } ?>
<?php if (!empty($extra['view'])) { ?><a class="btn" href="<?= e($extra['view']) ?>" target="_blank" rel="noopener"><?= e(__t('view_live')) ?> ↗</a><?php } ?>
<?php if (!empty($extra['history'])) { ?><a class="btn" href="<?= e(Admin::url('history', ['file' => $extra['history']])) ?>"><?= e(__t('nav_history')) ?></a><?php } ?>
<a class="btn" href="<?= e($back) ?>"><?= e(__t('back')) ?></a>
</span>
</div>
<div class="split">
<div class="split-main">
<?= $extra['before'] ?? '' ?>
<form method="post" action="<?= e($action) ?>" class="editor" data-editor>
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<input type="hidden" name="payload" value="">
<?= $treeHtml ?>
<div class="savebar"><span class="state" data-state></span><kbd class="kbd" data-kbd>Ctrl+S</kbd><button class="btn primary" type="submit" title="<?= e(__t('save_shortcut')) ?>"><?= e(__t('save')) ?></button></div>
</form>
<?= $extra['after'] ?? '' ?>
</div>
<?php if (!empty($extra['preview'])) { $pvq = $extra['preview']; ?>
<aside class="pv" data-preview data-url="<?= e(Admin::url('preview', ['still' => 1])) ?>" data-kind="<?= e($pvq['kind']) ?>" data-id="<?= e($pvq['id'] ?? '') ?>" data-s="<?= e($pvq['s'] ?? '') ?>" data-warn="<?= e(__t('pv_warn')) ?>">
<div class="pv-bar">
<span class="seg"><button type="button" class="btn sm on" data-pv-lang="ar">AR</button><button type="button" class="btn sm" data-pv-lang="en">EN</button></span>
<span class="seg"><button type="button" class="btn sm on" data-pv-dev="d"><?= e(__t('desktop')) ?></button><button type="button" class="btn sm" data-pv-dev="m"><?= e(__t('mobile')) ?></button></span>
<button type="button" class="btn sm" data-pv-reload title="<?= e(__t('pv_reload')) ?>"><?= Admin::icon('refresh') ?></button>
<span class="pv-state" data-pv-state></span>
</div>
<div class="pv-stage" data-pv-stage></div>
<p class="muted small pv-hint"><?= e(__t('pv_hint')) ?></p>
</aside>
<?php } ?>
</div>
