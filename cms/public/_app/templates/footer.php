<?php
/** @var string $lang @var array $dict @var array $page @var array $site */
$home = $page['kind'] === 'home';
$hash = static fn(string $id): string => $home ? '#' . $id : url(path_home($lang)) . '#' . $id;
$f = $dict['footer'];
$n = $dict['header']['nav'];
$c = $site['contact'];
$wa = 'https://wa.me/' . $c['whatsapp_number'];
?>
<footer class="footer">
<div class="wrap">
<div class="foot-cta">
<?= split_html('p', $f['big'], ['class' => 'foot-big']) ?>

<a class="btn btn-primary magnetic" href="<?= e($hash('quote')) ?>"><span><?= e($f['cta']) ?></span></a>
</div>
<div class="foot-cols">
<div>
<a class="logo foot-logo" href="<?= e($home ? '#home' : url(path_home($lang))) ?>" aria-label="<?= e($dict['header']['logoLabel']) ?>"><?= View::render('logo') ?></a>
<p><?= rich($f['blurb']) ?></p>
</div>
<div>
<h2><?= e($f['explore']) ?></h2>
<a href="<?= e($hash('configure')) ?>"><?= e($n['configure']) ?></a>
<a href="<?= e($hash('projects')) ?>"><?= e($n['projects']) ?></a>
<a href="<?= e($hash('services')) ?>"><?= e($n['services']) ?></a>
<a href="<?= e($hash('quote')) ?>"><?= e($n['contact']) ?></a>
</div>
<div>
<h2><?= e($f['guides']) ?></h2>
<?php foreach (Content::pages() as $id => $pg) { ?>
<a href="<?= e(url(path_page($lang, $id))) ?>"><?= e(Content::pageTitle($pg, $lang)) ?></a>
<?php } ?>
</div>
<div>
<h2><?= e($f['contact']) ?></h2>
<a class="foot-phone" dir="ltr" href="<?= e($c['phone']['href']) ?>"><?= e($c['phone']['label']) ?></a>
<a href="<?= e($wa) ?>" target="_blank" rel="noopener"><?= e($f['whatsapp']) ?></a>
<a dir="ltr" href="mailto:<?= e($c['email']) ?>"><?= e($c['email']) ?></a>
<?php foreach ($c['phones_extra'] ?? [] as $p) { ?>
<a dir="ltr" href="<?= e($p['href']) ?>"><?= e($p['label']) ?></a>
<?php } ?>
</div>
<div>
<h2><?= e($f['officesTitle']) ?></h2>
<?php foreach ($site['offices'][$lang] ?? [] as $o) { ?>
<p><?= e($o) ?></p>
<?php } ?>
</div>
<div>
<h2><?= e($f['follow']) ?></h2>
<?php foreach (['instagram', 'facebook', 'linkedin', 'youtube'] as $k) { if (!empty($site['social'][$k])) { ?>
<a href="<?= e($site['social'][$k]) ?>" target="_blank" rel="noopener"><?= e($f['social'][$k]) ?></a>
<?php } } ?>
<?php if (!empty($site['social']['dash'])) { ?>
<a href="<?= e($site['social']['dash']) ?>" target="_blank" rel="noopener">dashmarketing.us ↗</a>
<?php } ?>
</div>
</div>
</div>
</footer>
<a class="wa-float" href="<?= e($wa) ?>" target="_blank" rel="noopener" aria-label="<?= e($dict['waFloat']) ?>">
<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 00-11.2 19.6L3 29l6.6-1.7A13 13 0 1016 3zm0 23.6a10.6 10.6 0 01-5.4-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1116 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 01-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.3 6.3 0 001.3 3.3 14.3 14.3 0 005.5 4.9c1.4.6 2.9 1 3.9.8a3.3 3.3 0 002.1-1.5 2.7 2.7 0 00.2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg>
</a>
