<?php
/** @var string $lang @var array $dict @var array $site @var array $p (one language of the project, with slug/lang/status/more) */
$home = url(path_home($lang));
$hero = $p['hero'];
$crumbs = $p['crumbs'];
$cta = $p['cta'];
$pageRef = ['kind' => 'project', 'slug' => $p['slug']];
$lb = $dict['project']['lightbox'];
?>
<div class="proj">
<script type="application/ld+json"><?= json_ld(Schema::project($p)) ?></script>
<a class="skip-link" href="#main"><?= e($dict['skip']) ?></a>
<?= View::render('header', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef]) ?>
<main id="main">
<section class="p-hero">
<div class="wrap">
<nav class="crumbs" aria-label="<?= e($crumbs['label']) ?>">
<ol>
<li><a href="<?= e($home) ?>"><?= rich($crumbs['home']) ?></a></li>
<li><a href="<?= e($home . '#projects') ?>"><?= rich($crumbs['projects']) ?></a></li>
<li><span aria-current="page"><?= rich($crumbs['current']) ?></span></li>
</ol>
</nav>
<p class="eyebrow"><i class="dot"></i> <?= rich($hero['eyebrow']) ?></p>
<?= split_html('h1', $hero['title']) ?>

<p class="lede"><?= rich($hero['lede']) ?></p>
<dl class="p-specs" aria-label="<?= e($hero['specsLabel']) ?>">
<?php foreach ($hero['specs'] as $s) { ?>
<div><dt><?= rich($s['label']) ?></dt><dd<?= !empty($s['dir']) ? ' dir="' . e($s['dir']) . '"' : '' ?>><?= rich($s['value']) ?></dd></div>
<?php } ?>
</dl>
</div>
</section>

<section class="p-gallery" aria-label="<?= e($p['galleryLabel']) ?>">
<div class="wrap p-grid">
<?php foreach ($p['gallery'] as $i => $f) { ?>
<figure class="<?= e(implode(' ', array_merge(['p-fig'], array_map(static fn($l) => 'p-fig--' . $l, $f['layout'] ?? [])))) ?>" data-lightbox="<?= (int) $i ?>" tabindex="0" role="button">
<div class="p-img"><img src="<?= e(asset($f['src'])) ?>" alt="<?= e($f['alt']) ?>" width="<?= (int) $f['width'] ?>" height="<?= (int) $f['height'] ?>" loading="<?= $i === 0 ? 'eager' : 'lazy' ?>"<?= $i === 0 ? ' fetchpriority="high"' : '' ?> decoding="async"></div>
<figcaption><span class="tag"><?= rich($f['tag']) ?></span><b><?= rich($f['title']) ?></b><?php if (!empty($f['kind'])) { ?><em><?= rich($f['kind']) ?></em><?php } ?></figcaption>
</figure>
<?php } ?>
</div>
</section>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="<?= e($lb['label']) ?>" hidden>
<button class="lb-close" type="button" aria-label="<?= e($lb['close']) ?>">×</button>
<button class="lb-prev" type="button" aria-label="<?= e($lb['prev']) ?>">‹</button>
<figure><figcaption id="lb-cap"></figcaption></figure>
<button class="lb-next" type="button" aria-label="<?= e($lb['next']) ?>">›</button>
</div>

<?php foreach ($p['sections'] ?? [] as $s) { $st = $s['type'] ?? ''; ?>
<?php if ($st === 'note') { ?>
<section class="p-section">
<div class="wrap"><p class="fine p-note"><?= rich($s['html']) ?></p></div>
</section>
<?php } elseif ($st === 'materials') { ?>
<section class="p-section" aria-labelledby="<?= e($s['id']) ?>">
<div class="wrap">
<?= split_html('h2', $s['title'], ['id' => $s['id']]) ?>

<?php if (!empty($s['sub'])) { ?><p class="section-sub"><?= rich($s['sub']) ?></p><?php } ?>

<ol class="p-materials">
<?php foreach ($s['items'] as $it) { ?>
<li><b><?= rich($it['title']) ?></b><?= rich($it['text']) ?></li>
<?php } ?>
</ol>
<?php if (!empty($s['note'])) { ?><p class="fine p-note"><?= rich($s['note']) ?></p><?php } ?>
</div>
</section>
<?php } elseif ($st === 'lines') { ?>
<section class="p-section" aria-labelledby="<?= e($s['id']) ?>">
<div class="wrap">
<?= split_html('h2', $s['title'], ['id' => $s['id']]) ?>

<p class="section-sub p-lines-sub"><?= rich($s['sub']) ?></p>
<ul class="p-lines">
<?php foreach ($s['lines'] as $l) { ?>
<li style="--c:<?= e($l['color']) ?>">
<span class="pl-type"><?= rich($l['type']) ?></span>
<b dir="ltr"><?= e($l['name']) ?></b>
<span class="pl-for"><?= rich($l['concern']) ?></span>
<ul><?php foreach ($l['products'] as $pr) { ?><li dir="ltr"><?= e($pr) ?></li><?php } ?></ul>
</li>
<?php } ?>
</ul>
<p class="fine p-note"><?= rich($s['note']) ?></p>
</div>
</section>
<?php } elseif ($st === 'model3d') { ?>
<section class="p-section p-3d" aria-labelledby="<?= e($s['id']) ?>">
<div class="wrap">
<?= split_html('h2', $s['title'], ['id' => $s['id']]) ?>

<p class="section-sub"><?= rich($s['sub']) ?></p>
<div class="p3d" id="p3d">
<canvas class="gl" aria-label="<?= e($s['canvasLabel']) ?>" role="img"></canvas>
<img class="p3d-fallback" src="<?= e(asset($s['fallback']['src'])) ?>" alt="<?= e($s['fallback']['alt']) ?>" width="<?= (int) $s['fallback']['width'] ?>" height="<?= (int) $s['fallback']['height'] ?>" loading="lazy">
<p class="p3d-tip"><?= rich($s['tip']) ?></p>
<div class="p3d-views" role="group" aria-label="<?= e($s['viewsLabel']) ?>">
<?php foreach ($s['views'] as $v) { ?>
<button type="button" data-view="<?= e($v['id']) ?>"<?= $v['id'] === 'overview' ? ' class="is-on"' : '' ?>><?= rich($v['label']) ?></button>
<?php } ?>
</div>
</div>
</div>
</section>
<?php } ?>
<?php } ?>

<section class="wrap">
<div class="custom-band p-cta">
<div>
<p class="script"><?= rich($cta['script']) ?></p>
<h2 class="p-cta-title"><?= rich($cta['title']) ?></h2>
<p><?= rich($cta['text']) ?></p>
</div>
<div class="p-actions">
<a class="btn btn-primary magnetic" href="<?= e($home . '#quote') ?>"><span><?= rich($cta['primary']) ?></span></a>
<a class="btn btn-ghost magnetic" href="<?= e($cta['whatsappHref']) ?>" target="_blank" rel="noopener"><span><?= rich($cta['whatsapp']) ?></span></a>
</div>
</div>
<?php foreach ($p['more'] as $m) { ?>
<a class="p-more" href="<?= e(url(path_project($lang, $m['slug']))) ?>" hreflang="<?= e($lang) ?>">
<span class="section-kicker"><?= e($dict['project']['moreKicker']) ?></span>
<b><?= rich($m['title']) ?></b>
<span class="go"><?= e($dict['project']['arrow']) ?></span>
</a>
<?php } ?>
</section>
</main>
<?= View::render('footer', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef, 'site' => $site]) ?>
</div>
