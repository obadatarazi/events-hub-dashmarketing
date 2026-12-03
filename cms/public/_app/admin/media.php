<?php /** @var array $uploads @var array $photos @var array $usage (path => string[]) @var string $tab */ ?>
<div class="bar"><h1><?= e(__t('nav_media')) ?></h1></div>
<form method="post" enctype="multipart/form-data" class="card" action="<?= e(Admin::url('media')) ?>">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="upload">
<label><?= e(__t('upload_images')) ?><input type="file" name="photos[]" accept="image/jpeg,image/png,image/webp" multiple required><small><?= e(__t('photos_help')) ?></small></label>
<button class="btn primary"><?= e(__t('upload')) ?></button>
</form>
<p class="tabs"><a href="<?= e(Admin::url('media')) ?>"<?= $tab === 'uploads' ? ' class="on"' : '' ?>><?= e(__t('lib_uploads')) ?> (<?= count($uploads) ?>)</a><a href="<?= e(Admin::url('media', ['tab' => 'photos'])) ?>"<?= $tab === 'photos' ? ' class="on"' : '' ?>><?= e(__t('lib_photos')) ?> (<?= count($photos) ?>)</a></p>
<?php $list = $tab === 'photos' ? $photos : $uploads; if (!$list) { ?><p class="muted"><?= e(__t('nothing_here')) ?></p><?php } ?>
<div class="media-grid">
<?php foreach ($list as $m) { $used = $usage[$m['path']] ?? []; ?>
<figure class="mi">
<img src="<?= e(asset($m['path'])) ?>" alt="" loading="lazy">
<figcaption>
<code><?= e($m['path']) ?></code>
<small><?= (int) $m['width'] ?>×<?= (int) $m['height'] ?> · <?= e(number_format($m['bytes'] / 1024, 0)) ?> KB</small>
<small><?= $used ? e(__t('used_in')) . ' ' . count($used) : e(__t('unused')) ?></small>
<?php if ($m['source'] === 'uploads') { ?>
<form method="post" action="<?= e(Admin::url('media')) ?>" data-confirm="<?= e(__t('confirm_delete')) ?>"><input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>"><input type="hidden" name="act" value="delete"><input type="hidden" name="path" value="<?= e($m['path']) ?>">
<button class="btn sm danger"<?= $used ? ' disabled title="' . e(__t('in_use')) . '"' : '' ?>><?= e(__t('delete')) ?></button></form>
<?php } ?>
</figcaption>
</figure>
<?php } ?>
</div>
