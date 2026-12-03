<?php
declare(strict_types=1);

/** SEO panel for the page and project editors, and the site-wide SEO screen. */
final class AdminSeo
{
    private const CHECKS = ['c_title', 'c_desc', 'c_kw_ok', 'c_kw_warn', 'c_kw_title', 'c_kw_desc', 'c_kw_url', 'c_kw_lede', 'c_img', 'c_words'];

    private static function node(array $seo): array
    {
        $o = ['focusKeyword' => (string) ($seo['focusKeyword'] ?? '')];
        foreach ($seo as $k => $v) {
            if ($k !== 'focusKeyword' && $k !== 'noindex') {
                $o[$k] = $v;
            }
        }
        $o['noindex'] = !empty($seo['noindex']);
        return $o;
    }

    /** The panel: editable SEO fields (EN | AR) plus live Google preview, share preview and checklist for each language. */
    public static function panel(string $slug, array $raw, string $pathFor): string
    {
        $msgs = [];
        foreach (self::CHECKS as $k) {
            $msgs[$k] = __t($k);
        }
        foreach (['seo_good', 'seo_mid', 'seo_bad'] as $k) {
            $msgs[$k] = __t($k);
        }
        $origin = preg_replace('#^https?://#', '', rtrim((string) Content::site()['origin'], '/')) . Config::basePath();
        $urls = [];
        foreach (['en', 'ar'] as $l) {
            $urls[$l] = str_replace('/', ' › ', trim($origin . ($l === 'en' ? '/en' : '') . ($pathFor === 'page' ? '/' . $slug : '/projects/' . $slug), '/'));
        }
        $cols = '';
        foreach (['en', 'ar'] as $l) {
            $rtl = $l === 'ar';
            $cols .= '<div class="seo-col" data-l="' . $l . '"><h3><span class="f-tag">' . strtoupper($l) . '</span> ' . e(__t('serp_preview')) . '</h3>'
                . '<div class="score"><div class="ring" data-ring><b data-score>0</b></div><p><strong data-verdict></strong>' . e(__t('score_help')) . '</p></div>'
                . '<div class="serp" dir="' . ($rtl ? 'rtl' : 'ltr') . '"><div class="serp-site"><span class="serp-fav">EH</span><div><div class="serp-name">EVENTS HUB</div><div class="serp-url" data-url></div></div></div><div class="serp-title" data-serp-title></div><div class="serp-desc" data-serp-desc></div></div>'
                . '<h3 class="mt">' . e(__t('share_preview')) . '</h3><div class="share"><img alt="" data-share-img hidden><div><em>' . e(preg_replace('#/.*$#', '', $origin)) . '</em><b data-share-title></b><span data-share-desc></span></div></div>'
                . '<ul class="checks" data-checks></ul></div>';
        }
        $tree = Tree::paired('seo', ['seo' => self::node($raw['en']['seo'] ?? [])], ['seo' => self::node($raw['ar']['seo'] ?? [])]);
        return '<section class="card seo" data-seo data-slug="' . e($slug) . '" data-url-en="' . e($urls['en']) . '" data-url-ar="' . e($urls['ar']) . '" data-msg="' . e(json_encode($msgs, JSON_UNESCAPED_UNICODE)) . '">'
            . '<div class="seo-head"><h2>' . e(__t('seo_title')) . '</h2><span class="seg"><button type="button" class="btn sm on" data-serp-mode="d">' . e(__t('desktop')) . '</button><button type="button" class="btn sm" data-serp-mode="m">' . e(__t('mobile')) . '</button></span></div><p class="muted">' . e(__t('seo_help')) . '</p>' . $tree . '<div class="seo-langs">' . $cols . '</div></section>';
    }

    /** Merges the posted SEO subtree into the stored node of one language. Returns false when the title is missing. */
    public static function apply(array &$rawLang, array $posted): bool
    {
        $seoIn = is_array($posted['seo'] ?? null) ? $posted['seo'] : [];
        if (trim(plain($seoIn['title'] ?? '')) === '') {
            return false;
        }
        $seo = array_merge($rawLang['seo'] ?? [], $seoIn);
        if (($seo['focusKeyword'] ?? '') === '') {
            unset($seo['focusKeyword']);
        }
        if (empty($seo['noindex'])) {
            unset($seo['noindex']);
        }
        $rawLang['seo'] = $seo;
        return true;
    }

    /** Check input for one language of a stored page, project or the home meta. */
    public static function inputFor(array $langNode, string $slug, bool $isProject): array
    {
        $seo = $langNode['seo'] ?? [];
        $img = $isProject ? (($seo['image']['src'] ?? '') !== '' && ($seo['image']['alt'] ?? '') !== '') : (($seo['shareImage'] ?? '') !== '' && ($seo['shareAlt'] ?? '') !== '');
        return [
            'title' => (string) ($seo['title'] ?? ''), 'description' => (string) ($seo['description'] ?? ''),
            'keyword' => (string) ($seo['focusKeyword'] ?? ''), 'slug' => $slug,
            'lede' => (string) ($langNode['hero']['lede'] ?? ''), 'words' => SeoCheck::words($langNode), 'image' => $img,
        ];
    }

    /** Site-wide SEO screen: overview of every page, plus search tools (verification, analytics, indexing). */
    public static function screen(): void
    {
        $tab = ($_GET['tab'] ?? '') === 'connect' ? 'connect' : 'overview';
        $back = Admin::url('seo', $tab === 'connect' ? ['tab' => 'connect'] : []);
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            $site = Content::site();
            $id = Content::identity();
            $g = trim((string) ($_POST['verify_google'] ?? ''));
            $b = trim((string) ($_POST['verify_bing'] ?? ''));
            $ga = strtoupper(trim((string) ($_POST['ga4'] ?? '')));
            $okCode = static fn(string $v): bool => $v === '' || preg_match('/^[A-Za-z0-9_-]{10,100}$/', $v) === 1;
            if (!$okCode($g) || !$okCode($b) || ($ga !== '' && !preg_match('/^G-[A-Z0-9]{6,12}$/', $ga))) {
                Admin::flash(__t('bad_code'), 'err');
                Admin::redirect($back);
            }
            $id['verify'] = ['google' => $g, 'bing' => $b];
            $id['ga4'] = $ga;
            $site['identity'] = $id;
            Store::write('site.json', $site, 'Edited search tools');
            $cfgFile = Config::dataDir() . '/config.json';
            $cfg = is_file($cfgFile) ? (json_decode((string) file_get_contents($cfgFile), true) ?: []) : [];
            $cfg['noindex'] = !empty($_POST['noindex']);
            file_put_contents($cfgFile, json_encode($cfg), LOCK_EX);
            Store::bump();
            Admin::flash(__t('saved_live'));
            Admin::redirect($back);
        }
        $rows = [];
        $ui = Store::read('ui.json', []);
        $home = ['title' => __t('home'), 'edit' => Admin::url('ui', ['s' => 'meta']), 'view' => url('/'), 'kind' => 'home'];
        foreach (['en', 'ar'] as $l) {
            $m = $ui[$l]['meta'] ?? [];
            $home[$l] = SeoCheck::run($l, ['title' => (string) ($m['title'] ?? ''), 'description' => (string) ($m['description'] ?? '')]) + ['t' => mb_strlen((string) ($m['title'] ?? '')), 'd' => mb_strlen((string) ($m['description'] ?? '')), 'kw' => '', 'noindex' => false];
        }
        $rows[] = $home;
        foreach (Content::pages(true) as $id => $p) {
            $r = ['title' => Content::pageTitle($p, Admin::$lang), 'edit' => Admin::url('page', ['id' => $id]), 'view' => url(path_page(Admin::$lang, $id)), 'kind' => 'page', 'hidden' => empty($p['published'])];
            foreach (['en', 'ar'] as $l) {
                $r[$l] = SeoCheck::run($l, self::inputFor($p[$l] ?? [], $id, false)) + ['t' => mb_strlen((string) ($p[$l]['seo']['title'] ?? '')), 'd' => mb_strlen((string) ($p[$l]['seo']['description'] ?? '')), 'kw' => (string) ($p[$l]['seo']['focusKeyword'] ?? ''), 'noindex' => !empty($p[$l]['seo']['noindex'])];
            }
            $rows[] = $r;
        }
        foreach (Content::projects(true) as $slug => $p) {
            $r = ['title' => plain($p[Admin::$lang]['card']['title'] ?? $slug), 'edit' => Admin::url('project', ['slug' => $slug]), 'view' => url(path_project(Admin::$lang, $slug)), 'kind' => 'project', 'hidden' => empty($p['published'])];
            foreach (['en', 'ar'] as $l) {
                $r[$l] = SeoCheck::run($l, self::inputFor($p[$l] ?? [], $slug, true)) + ['t' => mb_strlen((string) ($p[$l]['seo']['title'] ?? '')), 'd' => mb_strlen((string) ($p[$l]['seo']['description'] ?? '')), 'kw' => (string) ($p[$l]['seo']['focusKeyword'] ?? ''), 'noindex' => !empty($p[$l]['seo']['noindex'])];
            }
            $rows[] = $r;
        }
        $site = rtrim((string) Content::site()['origin'], '/') . Config::basePath();
        Admin::render('seo', ['tab' => $tab, 'rows' => $rows, 'id' => Content::identity(), 'noindex' => Content::flag('noindex'), 'site' => $site], __t('nav_seo'));
    }
}
