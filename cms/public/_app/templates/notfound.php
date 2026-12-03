<?php
/** @var string $lang @var array $dict @var array $site @var array $nf */
$pageRef = ['kind' => 'plain'];
$home = url(path_home($lang));
?>
<div class="proj lp">
<a class="skip-link" href="#main"><?= e($dict['skip']) ?></a>
<?= View::render('header', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef]) ?>
<main id="main">
<section class="p-hero">
<div class="wrap">
<p class="eyebrow"><i class="dot"></i> <?= e($nf['eyebrow']) ?></p>
<?= split_html('h1', e($nf['heading'])) ?>

<p class="lede"><?= e($nf['text']) ?></p>
<div class="p-actions">
<a class="btn btn-primary magnetic" href="<?= e($home) ?>"><span><?= e($nf['home']) ?></span></a>
</div>
</div>
</section>
<section class="wrap lp-end">
<?php foreach (Content::pages() as $id => $pg) { ?>
<a class="p-more" href="<?= e(url(path_page($lang, $id))) ?>" hreflang="<?= e($lang) ?>">
<span class="section-kicker"><?= e($dict['footer']['guides']) ?></span>
<b><?= e(Content::pageTitle($pg, $lang)) ?></b>
<span class="go"><?= e($dict['pagesUi']['go'] ?? '→') ?></span>
</a>
<?php } ?>
</section>
</main>
<?= View::render('footer', ['lang' => $lang, 'dict' => $dict, 'page' => $pageRef, 'site' => $site]) ?>
</div>
