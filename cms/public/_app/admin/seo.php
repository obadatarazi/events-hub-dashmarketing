<?php /** @var string $tab @var array $rows @var array $id @var bool $noindex @var string $site */
$cls = static fn(int $s): string => $s >= 80 ? 'good' : ($s >= 50 ? 'mid' : 'bad');
$kinds = ['home' => __t('home'), 'page' => __t('kind_page'), 'project' => __t('kind_project')];
?>
<div class="bar"><h1><?= e(__t('nav_seo')) ?></h1></div>
<p class="tabs">
<a href="<?= e(Admin::url('seo')) ?>"<?= $tab === 'overview' ? ' class="on"' : '' ?>><?= e(__t('seo_overview')) ?></a>
<a href="<?= e(Admin::url('seo', ['tab' => 'connect'])) ?>"<?= $tab === 'connect' ? ' class="on"' : '' ?>><?= e(__t('seo_connect')) ?></a>
</p>
<?php if ($tab === 'overview') { ?>
<p class="muted"><?= e(__t('seo_overview_help')) ?></p>
<div class="card flush">
<table class="t seo-t">
<thead><tr><th><?= e(__t('page')) ?></th><th>EN</th><th>AR</th><th><?= e(__t('focus_keyword')) ?></th><th></th></tr></thead>
<tbody>
<?php foreach ($rows as $r) { ?>
<tr<?= !empty($r['hidden']) ? ' class="off"' : '' ?>>
<td><a href="<?= e($r['edit']) ?>"><strong><?= e($r['title']) ?></strong></a><br><small><?= e($kinds[$r['kind']] ?? '') ?><?= !empty($r['hidden']) ? ' · ' . e(__t('hidden')) : '' ?></small></td>
<?php foreach (['en', 'ar'] as $l) { $x = $r[$l]; ?>
<td><span class="mini <?= $cls($x['score']) ?>" title="<?= e(__t('c_title', ['n' => $x['t']]) . ' · ' . __t('c_desc', ['n' => $x['d']])) ?>"><?= (int) $x['score'] ?></span>
<small class="lens"><?= (int) $x['t'] ?> / <?= (int) $x['d'] ?></small><?= !empty($x['noindex']) ? ' <span class="pill">noindex</span>' : '' ?></td>
<?php } ?>
<td><small><?= e($r['en']['kw'] !== '' ? $r['en']['kw'] : '—') ?> / <?= e($r['ar']['kw'] !== '' ? $r['ar']['kw'] : '—') ?></small></td>
<td class="a"><a class="btn sm" href="<?= e($r['edit']) ?>"><?= e(__t('edit')) ?></a> <a class="btn sm" href="<?= e($r['view']) ?>" target="_blank" rel="noopener">↗</a></td>
</tr>
<?php } ?>
</tbody></table>
</div>
<p class="muted small"><?= e(__t('seo_overview_note')) ?></p>
<?php } else { ?>
<form method="post" action="<?= e(Admin::url('seo', ['tab' => 'connect'])) ?>" class="card">
<input type="hidden" name="_csrf" value="<?= e(Admin::csrf()) ?>">
<h2><?= e(__t('search_consoles')) ?></h2>
<div class="row3">
<label><?= e(__t('verify_google')) ?><input type="text" name="verify_google" value="<?= e($id['verify']['google']) ?>" dir="ltr" maxlength="100" placeholder="abc123…"><small><?= e(__t('verify_help')) ?></small></label>
<label><?= e(__t('verify_bing')) ?><input type="text" name="verify_bing" value="<?= e($id['verify']['bing']) ?>" dir="ltr" maxlength="100" placeholder="abc123…"></label>
<label><?= e(__t('ga4')) ?><input type="text" name="ga4" value="<?= e($id['ga4']) ?>" dir="ltr" maxlength="14" placeholder="G-XXXXXXXXXX"><small><?= e(__t('ga4_help')) ?></small></label>
</div>
<h2><?= e(__t('search_visibility')) ?></h2>
<label class="chk1"><input type="checkbox" name="noindex" value="1"<?= $noindex ? ' checked' : '' ?>> <?= e(__t('noindex_label')) ?></label>
<p class="muted"><?= e(__t('noindex_help')) ?></p>
<button class="btn primary"><?= e(__t('save')) ?></button>
</form>
<div class="card">
<h2><?= e(__t('crawl_files')) ?></h2>
<ul class="flist plain-list">
<?php foreach (['sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt'] as $f) { ?><li><a href="<?= e(url('/' . $f)) ?>" target="_blank" rel="noopener"><?= e($f) ?> ↗</a></li><?php } ?>
</ul>
<p class="muted small"><?= e(__t('crawl_help')) ?></p>
</div>
<?php } ?>
