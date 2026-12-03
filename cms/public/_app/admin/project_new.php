<?php /** @var array $old */ ?>
<div class="bar"><h1><?= e(__t('add_project')) ?></h1><span class="bar-r"><a class="btn" href="<?= e(Admin::url('projects')) ?>"><?= e(__t('back')) ?></a></span></div>
<p class="muted"><?= e(__t('newproj_help')) ?></p>
<form method="post" enctype="multipart/form-data" class="card" action="<?= e(Admin::url('project-new')) ?>">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<div class="row3">
<label><?= e(__t('title_en')) ?><input name="title_en" required value="<?= e($old['title_en'] ?? '') ?>" placeholder="GITEX Exhibition - Dubai"></label>
<label><?= e(__t('title_ar')) ?><input name="title_ar" dir="rtl" required value="<?= e($old['title_ar'] ?? '') ?>" placeholder="معرض GITEX - دبي"></label>
<label><?= e(__t('slug')) ?><input name="slug" pattern="[a-z0-9][a-z0-9-]{2,80}" value="<?= e($old['slug'] ?? '') ?>" placeholder="gitex-exhibition-dubai"><small><?= e(__t('slug_auto')) ?></small></label>
</div>
<div class="row3">
<label><?= e(__t('status')) ?><select name="status"><option value="accomplished"><?= e(__t('st_done')) ?></option><option value="proposed"><?= e(__t('st_proposed')) ?></option></select></label>
<label><?= e(__t('event_name')) ?> (EN)<input name="event_en" value="<?= e($old['event_en'] ?? '') ?>" placeholder="GITEX"></label>
<label><?= e(__t('event_name')) ?> (AR)<input name="event_ar" dir="rtl" value="<?= e($old['event_ar'] ?? '') ?>" placeholder="جايتكس"></label>
</div>
<div class="row3">
<label><?= e(__t('city')) ?> (EN)<input name="city_en" value="<?= e($old['city_en'] ?? '') ?>" placeholder="Dubai"></label>
<label><?= e(__t('city')) ?> (AR)<input name="city_ar" dir="rtl" value="<?= e($old['city_ar'] ?? '') ?>" placeholder="دبي"></label>
<label><?= e(__t('client')) ?> (EN)<input name="client_en" value="<?= e($old['client_en'] ?? '') ?>" placeholder="Dash Marketing"></label>
</div>
<label><?= e(__t('lede_en')) ?><textarea name="lede_en" rows="2"><?= e($old['lede_en'] ?? '') ?></textarea></label>
<label><?= e(__t('lede_ar')) ?><textarea name="lede_ar" rows="2" dir="rtl"><?= e($old['lede_ar'] ?? '') ?></textarea></label>
<label><?= e(__t('photos')) ?><input type="file" name="photos[]" accept="image/jpeg,image/png,image/webp" multiple required><small><?= e(__t('photos_help')) ?></small></label>
<button class="btn primary"><?= e(__t('create_project')) ?></button>
</form>
