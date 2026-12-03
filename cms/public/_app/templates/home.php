<?php
/** @var string $lang @var array $dict @var array $site @var array $projects (lang nodes, rail order) @var array $jsData */
$pageRef = ['kind' => 'home'];
$h = $dict['hero'];
$c = $dict['config'];
$s = $dict['showcase'];
$r = $dict['r2r'];
$sv = $dict['services'];
$pr = $dict['process'];
$info = $dict['info'];
$q = $dict['quote'];
$f = $q['form'];
$cc = $site['contact'];
$wa = 'https://wa.me/' . $cc['whatsapp_number'];
$icons = [
    '<path d="M6 40h36M10 40V18l14-8 14 8v22M18 40V26h12v14"/>',
    '<path d="M24 6l16 9v18l-16 9-16-9V15z M24 6v18m0 0l16-9M24 24L8 15m16 9v18"/>',
    '<path d="M8 38l14-14m4-4l4-4 6 6-4 4m-6-6l6 6M28 10l10 10M6 42l6-2-4-4z"/>',
    '<path d="M6 10h36v22H6z M18 40h12 M24 32v8 M14 18l6 5-6 5 M24 28h10"/>',
    '<path d="M10 38L30 8l8 6-20 30H10z M26 14l8 6 M10 44h28"/>',
    '<path d="M8 20v8l22 10V10L8 20z M30 16h4a6 6 0 010 16h-4 M12 28l3 12h6l-3-10"/>',
    '<circle cx="24" cy="24" r="17"/><path d="M7 24h34 M24 7c6 6 6 28 0 34 M24 7c-6 6-6 28 0 34"/>',
    '<path d="M24 6l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>',
    '<circle cx="17" cy="14" r="6"/><path d="M6 40v-5a11 11 0 0122 0v5 M32 12a5.5 5.5 0 010 11 M36 40v-4a9 9 0 00-5-8"/>',
    '<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M21 21l8 5-8 5z M20 9h8"/>',
];
$sectionHead = static function (string $kicker, string $title, string $sub): string {
    return '<div class="section-head"><div><p class="section-kicker">' . e($kicker) . '</p>' . split_html('h2', $title) . '</div><p class="section-sub">' . rich($sub) . '</p></div>';
};
$modKeys = ['desk', 'ledwall', 'kiosks', 'sign', 'meeting'];
$defaultMods = ['desk', 'ledwall', 'kiosks', 'sign'];
$modText = implode($c['summary']['sep'], array_map(static fn($m) => $c['modules'][$m], $defaultMods));
?>
<script type="application/ld+json"><?= json_ld(Schema::home($lang, $projectsRaw)) ?></script>
<a class="skip-link" href="#main"><?= e($dict['skip']) ?></a>
<div class="loader" id="loader" role="status" aria-live="polite">
<div class="loader-inner">
<p class="loader-brand" dir="ltr">EVENTS <b>HUB</b></p>
<p class="loader-sub"><?= e($dict['loaderSub']) ?><span class="dots"></span></p>
<div class="loader-bar"><i id="loader-fill" style="transform:scaleX(0)"></i></div>
<p class="loader-pct" dir="ltr"><span id="loader-pct">0</span>%</p>
</div>
</div>
<?= View::render('header', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef]) ?>
<main id="main">
<section class="hero" id="home">
<div class="hero-stage" id="hero-stage">
<canvas id="booth-gl" class="gl" aria-label="<?= e($h['canvasLabel']) ?>" role="img"></canvas>
<img class="gl-fallback" src="<?= e(asset('render-booth.jpg')) ?>" alt="<?= e($h['fallbackAlt']) ?>">
<div class="hotspots" id="hotspots">
<?php foreach ($h['hotspots'] as $sp) { ?>
<button class="hotspot" data-anchor="<?= e($sp['anchor']) ?>" type="button"><i></i><span><?= e($sp['title']) ?></span></button>
<?php } ?>
</div>
<div class="hotspot-card" id="hotspot-card" role="dialog" aria-modal="false" aria-labelledby="hc-title" hidden>
<button class="hc-close" type="button" aria-label="<?= e($h['cardClose']) ?>">×</button>
<p class="hc-kicker"><?= e($h['cardKicker']) ?></p>
<h3 id="hc-title"></h3>
<p id="hc-body"></p>
<a href="#configure" class="hc-link"><?= e($h['cardLink']) ?></a>
</div>
</div>
<div class="hero-veil" aria-hidden="true"></div>
<div class="wrap hero-wrap">
<div class="hero-content">
<p class="eyebrow"><i class="dot"></i> <?= rich($h['eyebrow']) ?></p>
<?= split_html('h1', $h['title'], ['class' => 'split']) ?>

<p class="lede"><?= rich($h['lede']) ?></p>
<div class="hero-ctas">
<a class="btn btn-primary magnetic" href="#configure"><span><?= e($h['ctaBuild']) ?></span></a>
<a class="btn btn-ghost magnetic" href="#quote"><span><?= e($h['ctaQuote']) ?></span></a>
</div>
</div>
</div>
<div class="hero-hint" aria-hidden="true"><span class="drag-ico"></span> <?= e($h['hint']) ?></div>
<a class="scroll-cue" href="#intro" aria-label="<?= e($h['scrollCue']) ?>"><span></span></a>
</section>

<div class="marquee" aria-hidden="true">
<div class="marquee-track"><?php for ($k = 0; $k < 2; $k++) { foreach ($dict['marquee'] as $m) { ?><span><?= e($m) ?></span><b>✦</b><?php } } ?></div>
</div>

<section class="section intro" id="intro">
<div class="wrap">
<p class="section-kicker"><?= e($dict['intro']['kicker']) ?></p>
<?= split_html('p', $dict['intro']['statement'], ['class' => 'big-statement'], true) ?>

</div>
</section>

<section class="section configurator" id="configure">
<div class="wrap">
<div class="section-head">
<div>
<p class="section-kicker"><?= e($c['kicker']) ?></p>
<?= split_html('h2', $c['title']) ?>

</div>
<p class="section-sub"><?= e($c['sub']) ?></p>
</div>
<div class="cfg">
<div class="cfg-stage">
<canvas id="config-gl" class="gl" aria-label="<?= e($c['canvasLabel']) ?>" role="img"></canvas>
<img class="gl-fallback" src="<?= e(asset('render-booth.jpg')) ?>" alt="<?= e($c['fallbackAlt']) ?>" loading="lazy" decoding="async">
<div class="cfg-badge" id="cfg-badge"><?= e($c['summary']['sizes']['6x3']) ?></div>
<p class="cfg-tip"><?= e($c['tip']) ?></p>
<div class="cfg-drag" id="cfg-drag">
<span class="cfg-drag-hint"><?= e($c['dragHint']) ?></span>
<button type="button" id="cfg-reset" class="cfg-reset" hidden><?= e($c['reset']) ?></button>
</div>
</div>
<form class="cfg-panel" id="cfg-form">
<fieldset>
<legend><?= e($c['legends'][0]) ?></legend>
<div class="seg" role="radiogroup">
<?php foreach (['3x3', '6x3', '6x6', 'island'] as $sz) { ?>
<label><input type="radio" name="size" value="<?= $sz ?>"<?= $sz === '6x3' ? ' checked' : '' ?>><span><?= e($c['sizeButtons'][$sz]) ?></span></label>
<?php } ?>
</div>
</fieldset>
<fieldset>
<legend><?= e($c['legends'][1]) ?></legend>
<div class="swatches">
<?php foreach ($c['swatches'] as $sw) { ?>
<label title="<?= e($sw['title']) ?>"><input type="radio" name="accent" value="<?= e($sw['value']) ?>"<?= strtoupper($sw['value']) === '#BEFA02' ? ' checked' : '' ?>><span style="--c:<?= e($sw['value']) ?>"></span></label>
<?php } ?>
<label class="custom-c" title="<?= e($c['customTitle']) ?>"><input type="color" name="accent-custom" value="#ffffff" aria-label="<?= e($c['customLabel']) ?>"><span>+</span></label>
</div>
</fieldset>
<fieldset>
<legend><?= e($c['legends'][2]) ?></legend>
<div class="toggles">
<?php foreach ($modKeys as $mk) { ?>
<label class="tgl"><input type="checkbox" name="mod" value="<?= $mk ?>"<?= in_array($mk, $defaultMods, true) ? ' checked' : '' ?>><span class="sw"></span><?= e($c['modules'][$mk]) ?></label>
<?php } ?>
</div>
</fieldset>
<div class="cfg-summary" id="cfg-summary" aria-live="polite">
<div><span><?= e($c['summary']['size']) ?></span><b><?= e($c['summary']['sizes']['6x3']) ?></b></div>
<div><span><?= e($c['summary']['accent']) ?></span><b><i style="background:#BEFA02"></i><bdi dir="ltr">#BEFA02</bdi></b></div>
<div><span><?= e($c['summary']['modules']) ?></span><b><?= e($modText) ?></b></div>
</div>
<button class="btn btn-primary btn-block magnetic" type="button" id="cfg-request"><span><?= e($c['request']) ?></span></button>
<p class="fine"><?= e($c['fine']) ?></p>
</form>
</div>
</div>
</section>

<section class="showcase" id="projects">
<div class="showcase-pin">
<div class="showcase-head wrap">
<div>
<p class="section-kicker"><?= e($s['kicker']) ?></p>
<?= split_html('h2', $s['title']) ?>

</div>
<p class="section-sub"><?= rich($s['sub']) ?></p>
</div>
<div class="h-track" id="h-track">
<?php foreach ($projects as $p) { $card = $p['card']; $img = $card['image']; ?>
<a class="h-card h-card--wide h-card--link" href="<?= e(url(path_project($lang, $p['slug']))) ?>">
<div class="h-img"><img src="<?= e(asset($img['src'])) ?>" alt="<?= e($img['alt']) ?>" width="<?= (int) $img['width'] ?>" height="<?= (int) $img['height'] ?>" loading="lazy"></div>
<div class="h-cap">
<span class="tag"><?= rich($card['tag']) ?></span>
<b><?= rich($card['title']) ?></b>
<em<?= !empty($card['subtitleDir']) ? ' dir="' . e($card['subtitleDir']) . '"' : '' ?>><?= rich($card['subtitle']) ?></em>
<?php if (!empty($card['blurb'])) { ?><p><?= rich($card['blurb']) ?></p><?php } ?>
<span class="h-go"><?= e($s['go']) ?></span>
</div>
</a>
<?php } ?>
<div class="h-card h-card--cta">
<p class="script"><?= e($s['cta']['script']) ?></p>
<h3><?= e($s['cta']['title']) ?></h3>
<p><?= e($s['cta']['text']) ?></p>
<a class="btn btn-primary magnetic" href="#quote"><span><?= e($s['cta']['button']) ?></span></a>
</div>
</div>
<div class="h-progress"><i id="h-progress"></i></div>
</div>
</section>

<section class="section r2r" id="render-reality">
<div class="wrap">
<?= $sectionHead($r['kicker'], $r['title'], $r['sub']) ?>

<div class="compare" id="compare" style="--pos:50%">
<img class="cmp-real" src="<?= e(asset('photos/meraki-derma-jeddah/island-stand-front.jpg')) ?>" alt="<?= e($r['realAlt']) ?>" loading="lazy" decoding="async">
<div class="cmp-render-wrap">
<img class="cmp-render" src="<?= e(asset('photos/meraki-derma-jeddah/3d-model.jpg')) ?>" alt="<?= e($r['renderAlt']) ?>" loading="lazy" decoding="async">
</div>
<span class="cmp-label cmp-l"><?= e($r['labelL']) ?></span>
<span class="cmp-label cmp-r"><?= e($r['labelR']) ?></span>
<div class="cmp-handle" aria-hidden="true"><i></i></div>
<input type="range" min="0" max="100" value="50" aria-label="<?= e($r['rangeLabel']) ?>" id="compare-range">
</div>
<p class="fine"><?= e($r['fine']) ?></p>
</div>
</section>

<section class="section services" id="services">
<div class="wrap">
<?= $sectionHead($sv['kicker'], $sv['title'], $sv['sub']) ?>

<div class="svc-grid">
<?php foreach ($sv['items'] as $i => $it) { ?>
<article class="svc">
<svg class="ico" viewBox="0 0 48 48"><?= $icons[$i] ?? '' ?></svg>
<h3><?= rich($it['title']) ?></h3>
<p><?= e($it['text']) ?></p>
</article>
<?php } ?>
</div>
</div>
</section>

<section class="section process" id="process">
<div class="wrap">
<?= $sectionHead($pr['kicker'], $pr['title'], $pr['sub']) ?>

<div class="tl-wrap">
<ol class="timeline" id="timeline">
<?php foreach ($pr['steps'] as $i => $st) { ?>
<li><span class="tl-n"><?= str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT) ?></span><h3><?= e($st['title']) ?></h3><p><?= e($st['text']) ?></p></li>
<?php } ?>
</ol>
<div class="tl-line" aria-hidden="true"><i id="tl-fill"></i></div>
</div>
</div>
</section>

<section class="section stats" id="stats">
<div class="wrap">
<div class="stats-grid">
<?php foreach ($dict['stats'] as $st) { ?>
<div class="stat">
<b dir="ltr" data-count="<?= e($st['count']) ?>" data-suffix="<?= e($st['suffix']) ?>"><?= e($st['count'] . $st['suffix']) ?></b>
<span><?= e($st['label']) ?></span>
</div>
<?php } ?>
</div>
</div>
</section>

<section class="info" id="about">
<div class="wrap info-cols">
<div class="info-copy">
<p class="section-kicker"><?= e($info['kicker']) ?></p>
<h2><?= rich($info['title']) ?></h2>
<?php foreach ($info['paragraphs'] as $para) { ?>
<p><?= bidi($lang, $para) ?></p>
<?php } ?>
<h3 class="info-sub"><?= e($info['guidesTitle']) ?></h3>
<nav class="info-links" aria-label="<?= e($info['guidesTitle']) ?>">
<?php foreach (Content::pages() as $id => $pg) { ?>
<a href="<?= e(url(path_page($lang, $id))) ?>" hreflang="<?= e($lang) ?>"><?= e(Content::pageTitle($pg, $lang)) ?></a>
<?php } ?>
</nav>
</div>
<div>
<h3 class="info-sub" style="margin-top:0"><?= e($info['faqTitle']) ?></h3>
<div class="lp-faq">
<?php foreach ($info['faq'] as $fq) { ?>
<details class="lp-q">
<summary><h3><?= bidi($lang, $fq['q']) ?></h3></summary>
<p><?= bidi($lang, $fq['a']) ?></p>
</details>
<?php } ?>
</div>
</div>
</div>
</section>

<section class="section quote" id="quote">
<div class="wrap quote-grid">
<div class="quote-copy">
<p class="section-kicker"><?= e($q['kicker']) ?></p>
<?= split_html('h2', $q['title']) ?>

<p class="section-sub"><?= e($q['sub']) ?></p>
<ul class="quote-points"><?php foreach ($q['points'] as $pt) { ?><li><?= e($pt) ?></li><?php } ?></ul>
<a class="wa-inline" href="<?= e($wa) ?>" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 00-11.2 19.6L3 29l6.6-1.7A13 13 0 1016 3zm0 23.6a10.6 10.6 0 01-5.4-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1116 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 01-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.3 6.3 0 001.3 3.3 14.3 14.3 0 005.5 4.9c1.4.6 2.9 1 3.9.8a3.3 3.3 0 002.1-1.5 2.7 2.7 0 00.2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg><?= e($q['waInline']) ?></a>
<div class="quote-contact">
<a class="qc-phone" dir="ltr" href="<?= e($cc['phone']['href']) ?>"><?= e($cc['phone']['label']) ?></a>
<a dir="ltr" href="mailto:<?= e($cc['email']) ?>"><?= e($cc['email']) ?></a>
<span><?= e($q['offices']) ?></span>
</div>
</div>
<form class="quote-form" id="quote-form" novalidate>
<div class="cfg-carry" id="cfg-carry" hidden></div>
<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;clip:rect(0,0,0,0)">
<div class="row2">
<label><?= e($f['name']) ?><input name="name" required autocomplete="name" placeholder="<?= e($f['namePh']) ?>"></label>
<label><?= e($f['company']) ?><input name="company" autocomplete="organization" placeholder="<?= e($f['companyPh']) ?>"></label>
</div>
<div class="row2">
<label><?= e($f['email']) ?><input name="email" type="email" required autocomplete="email" placeholder="<?= e($f['emailPh']) ?>"></label>
<label><?= e($f['phone']) ?><input name="phone" autocomplete="tel" placeholder="<?= e($f['phonePh']) ?>"></label>
</div>
<div class="row2">
<label><?= e($f['type']) ?>
<select name="type" id="q-type"><?php foreach ($f['types'] as $t) { ?><option><?= e($t) ?></option><?php } ?></select>
</label>
<label><?= e($f['size']) ?>
<select name="size" id="q-size">
<?php foreach ($f['sizeGroups'] as $gi => $g) { if (!empty($g['label'])) { ?><optgroup label="<?= e($g['label']) ?>"><?php foreach ($g['options'] as $o) { ?><option value="<?= e($o['value']) ?>"><?= e($o['label']) ?></option><?php } ?></optgroup>
<?php } else { foreach ($g['options'] as $o) { ?><option value="<?= e($o['value']) ?>"><?= e($o['label']) ?></option>
<?php } } } ?>
</select>
</label>
</div>
<label id="q-size-custom-wrap" hidden><?= e($f['customSize']) ?><input name="sizeCustom" id="q-size-custom" placeholder="<?= e($f['customSizePh']) ?>" autocomplete="off" dir="ltr"></label>
<div class="row2">
<label><?= e($f['event']) ?><input name="event" placeholder="<?= e($f['eventPh']) ?>"></label>
<label><?= e($f['dates']) ?><input name="dates" placeholder="<?= e($f['datesPh']) ?>"></label>
</div>
<label><?= e($f['msg']) ?><textarea name="msg" rows="3" placeholder="<?= e($f['msgPh']) ?>"></textarea></label>
<div class="form-actions">
<a class="btn btn-primary magnetic" id="q-wa" href="<?= e($wa) ?>" target="_blank" rel="noopener"><span><?= e($f['send']) ?></span></a>
</div>
<p class="form-note" id="form-note" role="status" aria-live="polite"></p>
</form>
</div>
</section>
</main>
<?= View::render('footer', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef, 'site' => $site]) ?>

<script type="application/json" id="home-data"><?= json_ld($jsData) ?></script>
