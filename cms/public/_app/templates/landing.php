<?php
/** @var string $lang @var array $dict @var array $site @var array $pg (one language of the page) @var array $t pagesUi */
$home = url(path_home($lang));
$hero = $pg['hero'];
$cta = $pg['cta'];
$wa = 'https://wa.me/' . $site['contact']['whatsapp_number'] . '?text=' . uri_component((string) ($cta['whatsappText'] ?? ''));
$pageRef = ['kind' => 'page', 'id' => $pg['id']];
?>
<div class="proj lp">
<script type="application/ld+json"><?= json_ld(Schema::page($lang, $pg, $t['home'])) ?></script>
<a class="skip-link" href="#main"><?= e($dict['skip']) ?></a>
<?= View::render('header', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef]) ?>
<main id="main">
<section class="p-hero">
<div class="wrap">
<nav class="crumbs" aria-label="<?= e($t['crumbsLabel']) ?>">
<ol>
<li><a href="<?= e($home) ?>"><?= e($t['home']) ?></a></li>
<li><span aria-current="page"><?= e($pg['seo']['breadcrumbName']) ?></span></li>
</ol>
</nav>
<p class="eyebrow"><i class="dot"></i> <?= rich($hero['eyebrow']) ?></p>
<?= split_html('h1', $hero['title']) ?>

<p class="lede"><?= bidi($lang, $hero['lede']) ?></p>
<dl class="p-specs" aria-label="<?= e($hero['specsLabel']) ?>">
<?php foreach ($hero['specs'] as $s) { ?>
<div><dt><?= rich($s['label']) ?></dt><dd<?= !empty($s['dir']) ? ' dir="' . e($s['dir']) . '"' : '' ?>><?= bidi($lang, $s['value']) ?></dd></div>
<?php } ?>
</dl>
</div>
</section>

<?php foreach ($pg['blocks'] ?? [] as $b) { $type = $b['type'] ?? ''; ?>
<?php if ($type === 'text') { ?>
<section class="lp-sec">
<div class="wrap lp-narrow">
<h2><?= rich($b['title']) ?></h2>
<?php foreach ($b['paragraphs'] ?? [] as $p) { ?>
<p><?= bidi($lang, $p) ?></p>
<?php } ?>
</div>
</section>
<?php } elseif ($type === 'cards') { $ordered = !empty($b['ordered']); ?>
<section class="lp-sec">
<div class="wrap">
<h2><?= rich($b['title']) ?></h2>
<?php if (!empty($b['intro'])) { ?><p class="lp-intro"><?= bidi($lang, $b['intro']) ?></p><?php } ?>

<ol class="lp-grid<?= $ordered ? ' is-ordered' : '' ?>">
<?php foreach ($b['items'] ?? [] as $j => $it) { ?>
<li class="lp-card">
<?php if ($ordered) { ?><span class="tl-n"><?= str_pad((string) ($j + 1), 2, '0', STR_PAD_LEFT) ?></span><?php } ?>
<h3><?= bidi($lang, $it['title']) ?></h3>
<p><?= bidi($lang, $it['text']) ?></p>
</li>
<?php } ?>
</ol>
</div>
</section>
<?php } elseif ($type === 'projects') { ?>
<section class="lp-sec">
<div class="wrap">
<h2><?= rich($b['title']) ?></h2>
<?php if (!empty($b['intro'])) { ?><p class="lp-intro"><?= bidi($lang, $b['intro']) ?></p><?php } ?>

<ul class="lp-projects">
<?php foreach ($b['slugs'] ?? [] as $slug) { $raw = Content::project((string) $slug); if (!$raw) { continue; } $p = Content::projectLang($raw, $lang); $img = $p['card']['image']; ?>
<li>
<a class="lp-proj" href="<?= e(url(path_project($lang, $slug))) ?>" hreflang="<?= e($lang) ?>">
<img src="<?= e(asset($img['src'])) ?>" alt="<?= e($img['alt']) ?>" width="<?= (int) $img['width'] ?>" height="<?= (int) $img['height'] ?>" loading="lazy" decoding="async">
<span class="lp-proj-cap">
<b><?= rich($p['card']['title']) ?></b>
<em<?= !empty($p['card']['subtitleDir']) ? ' dir="' . e($p['card']['subtitleDir']) . '"' : '' ?>><?= rich($p['card']['subtitle']) ?></em>
<span class="h-go"><?= e($t['viewProject']) ?></span>
</span>
</a>
</li>
<?php } ?>
</ul>
</div>
</section>
<?php } elseif ($type === 'faq') { ?>
<section class="lp-sec">
<div class="wrap lp-narrow">
<h2><?= rich($b['title']) ?></h2>
<div class="lp-faq">
<?php foreach ($b['items'] ?? [] as $f) { ?>
<details class="lp-q">
<summary><h3><?= bidi($lang, $f['q']) ?></h3></summary>
<p><?= bidi($lang, $f['a']) ?></p>
</details>
<?php } ?>
</div>
</div>
</section>
<?php } ?>
<?php } ?>

<section class="wrap lp-end">
<div class="custom-band p-cta">
<div>
<p class="script"><?= rich($cta['script']) ?></p>
<h2 class="lp-cta-title"><?= rich($cta['title']) ?></h2>
<p><?= bidi($lang, $cta['text']) ?></p>
</div>
<div class="p-actions">
<a class="btn btn-primary magnetic" href="<?= e($home . '#quote') ?>"><span><?= rich($cta['primary']) ?></span></a>
<a class="btn btn-ghost magnetic" href="<?= e($wa) ?>" target="_blank" rel="noopener"><span><?= rich($cta['whatsapp']) ?></span></a>
</div>
</div>
<?php foreach ($pg['related'] ?? [] as $rid) { $rp = Content::page((string) $rid); if (!$rp) { continue; } ?>
<a class="p-more" href="<?= e(url(path_page($lang, (string) $rid))) ?>" hreflang="<?= e($lang) ?>">
<span class="section-kicker"><?= e($t['relatedKicker']) ?></span>
<b><?= e(Content::pageTitle($rp, $lang)) ?></b>
<span class="go"><?= e($t['go']) ?></span>
</a>
<?php } ?>
</section>
</main>
<?= View::render('footer', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef, 'site' => $site]) ?>
</div>
