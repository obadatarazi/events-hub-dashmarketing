<?php
declare(strict_types=1);

/** Admin controllers: one method per screen. */
final class AdminPages
{
    public static function run(): void
    {
        try {
            self::dispatch();
        } catch (Throwable $t) {
            $dir = Config::dataDir() . '/logs';
            @mkdir($dir, 0750, true);
            if (is_file($dir . '/error.log') && filesize($dir . '/error.log') > 524288) {
                @rename($dir . '/error.log', $dir . '/error.log.1');
            }
            @file_put_contents($dir . '/error.log', gmdate('c') . ' admin ' . get_class($t) . ': ' . $t->getMessage() . ' @ ' . $t->getFile() . ':' . $t->getLine() . "\n", FILE_APPEND);
            if (headers_sent()) {
                exit;
            }
            if (session_status() === PHP_SESSION_ACTIVE && ($_GET['p'] ?? 'dash') !== 'dash' && ($_GET['p'] ?? '') !== 'login') {
                Admin::flash(__t('err_generic'), 'err');
                Admin::redirect(Admin::url(Admin::loggedIn() ? '' : 'login'));
            }
            http_response_code(500);
            exit('Error');
        }
    }

    private static function dispatch(): void
    {
        Admin::start();
        $p = (string) ($_GET['p'] ?? 'dash');
        if ($p === 'setup') {
            self::setup();
            return;
        }
        if ($p === 'login') {
            self::login();
            return;
        }
        Admin::requireLogin();
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            Admin::checkCsrf();
        }
        switch ($p) {
            case 'logout':
                Admin::logout();
                Admin::redirect(Admin::url('login'));
                // no break
            case 'site':
                self::site();
                return;
            case 'ui':
                self::ui();
                return;
            case 'pages':
                self::pages();
                return;
            case 'page':
                self::page();
                return;
            case 'projects':
                self::projects();
                return;
            case 'project-new':
                self::projectNew();
                return;
            case 'project':
                self::project();
                return;
            case 'media':
                self::media();
                return;
            case 'media-api':
                self::mediaApi();
                return;
            case 'history':
                self::history();
                return;
            case 'preview':
                self::preview();
                return;
            case 'identity':
                AdminIdentity::screen();
                return;
            case 'seo':
                AdminSeo::screen();
                return;
            case 'settings':
                self::settings();
                return;
            default:
                self::dash();
        }
    }

    // ---- helpers -------------------------------------------------------------------------------

    private static function isPost(): bool
    {
        return ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
    }

    /** @return array decoded editor payload (the browser serialises the form into one JSON field) */
    private static function payload(string $back): array
    {
        $raw = (string) ($_POST['payload'] ?? '');
        $j = strlen($raw) <= 6 * 1024 * 1024 ? json_decode($raw, true, 64) : null;
        if (!is_array($j)) {
            Admin::flash(__t('err_generic'), 'err');
            Admin::redirect($back);
        }
        return $j;
    }

    private static function slugify(string $s): string
    {
        $s = strtolower(trim($s));
        $s = preg_replace('/[^a-z0-9]+/', '-', $s) ?? '';
        return trim(substr(trim($s, '-'), 0, 70), '-');
    }

    private static function nextOrder(array $items): int
    {
        $max = 0;
        foreach ($items as $i) {
            $max = max($max, (int) ($i['order'] ?? 0));
        }
        return $max + 1;
    }

    /** Move an item up/down in an ordered collection and renumber. */
    private static function reorder(string $dir, string $id, string $act): void
    {
        $items = $dir === 'pages' ? Content::pages(true) : Content::projects(true);
        $ids = array_keys($items);
        $i = array_search($id, $ids, true);
        if ($i === false) {
            return;
        }
        $j = $act === 'up' ? $i - 1 : $i + 1;
        if ($j < 0 || $j >= count($ids)) {
            return;
        }
        [$ids[$i], $ids[$j]] = [$ids[$j], $ids[$i]];
        foreach ($ids as $n => $k) {
            $raw = $items[$k];
            if (($raw['order'] ?? 0) !== $n + 1) {
                $raw['order'] = $n + 1;
                Store::write("$dir/$k.json", $raw, 'order');
            }
        }
    }

    /** Applies a posted editor payload to a stored page (Save and live preview). Throws RuntimeException with a readable message when the input is not valid. */
    public static function mergePage(array $raw, array $in, string $id): array
    {
        $meta = Tree::clean($in['meta'] ?? []);
        $lang = Tree::clean($in['lang'] ?? []);
        $seoIn = Tree::clean($in['seo'] ?? []);
        $existing = array_keys(Content::pages(true));
        foreach (['en', 'ar'] as $l) {
            $node = $lang[$l] ?? [];
            if (trim(plain($node['hero']['title'] ?? '')) === '' || !AdminSeo::apply($raw[$l], $seoIn[$l] ?? [])) {
                throw new RuntimeException(__t('titles_needed'));
            }
            $node['related'] = array_values(array_filter(array_unique($node['related'] ?? []), static fn($r) => in_array($r, $existing, true) && $r !== $id));
            foreach (($node['blocks'] ?? []) as $bi => $b) {
                if (($b['type'] ?? '') === 'projects') {
                    $node['blocks'][$bi]['slugs'] = array_values(array_filter($b['slugs'] ?? [], static fn($s) => Content::project((string) $s, true) !== null));
                }
            }
            $raw[$l] = array_merge($raw[$l], $node);
        }
        $raw['published'] = !empty($meta['published']);
        $raw['schema_service'] = in_array($meta['schema_service'] ?? '', ['', 'syria', 'all'], true) ? $meta['schema_service'] : '';
        $raw['nav_title'] = ['en' => (string) ($meta['nav_title']['en'] ?? $id), 'ar' => (string) ($meta['nav_title']['ar'] ?? $id)];
        Media::fixSizes($raw);
        return $raw;
    }

    /** Applies a posted editor payload to a stored project (Save and live preview). */
    public static function mergeProject(array $raw, array $in, string $slug): array
    {
        $meta = Tree::clean($in['meta'] ?? []);
        $lang = Tree::clean($in['lang'] ?? []);
        $seoIn = Tree::clean($in['seo'] ?? []);
        $all = array_keys(Content::projects(true));
        foreach (['en', 'ar'] as $l) {
            $node = $lang[$l] ?? [];
            if (trim(plain($node['hero']['title'] ?? '')) === '' || !AdminSeo::apply($raw[$l], $seoIn[$l] ?? [])) {
                throw new RuntimeException(__t('titles_needed'));
            }
            if (empty($node['gallery'])) {
                throw new RuntimeException(__t('need_photo'));
            }
            foreach (($node['gallery'] ?? []) as $gi => $g) {
                $node['gallery'][$gi]['layout'] = array_values(array_intersect(['full', 'half', 'third', 'tall'], $g['layout'] ?? []));
                if ($node['gallery'][$gi]['layout'] === []) {
                    $node['gallery'][$gi]['layout'] = ['half'];
                }
            }
            $node['more'] = array_values(array_filter($node['more'] ?? [], static fn($m) => in_array($m['slug'] ?? '', $all, true) && ($m['slug'] ?? '') !== $slug));
            $raw[$l] = array_merge($raw[$l], $node);
            $raw[$l]['slug'] = $slug;
            $raw[$l]['lang'] = $l;
        }
        $raw['published'] = !empty($meta['published']);
        $raw['status'] = ($meta['status'] ?? '') === 'proposed' ? 'proposed' : 'accomplished';
        Media::fixSizes($raw);
        return $raw;
    }

    /** Applies a posted site and contact payload (Save and live preview). */
    public static function mergeSite(array $site, array $in): array
    {
        $new = Tree::clean($in['site'] ?? []);
        $off = Tree::clean($in['offices'] ?? []);
        $c = $new['contact'] ?? [];
        $c['whatsapp_number'] = preg_replace('/\D+/', '', (string) ($c['whatsapp_number'] ?? ''));
        if (strlen($c['whatsapp_number']) < 8 || strlen($c['whatsapp_number']) > 15) {
            throw new RuntimeException(__t('bad_whatsapp'));
        }
        if (!filter_var($c['email'] ?? '', FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException(__t('bad_email'));
        }
        $c['phone']['href'] = 'tel:' . preg_replace('/[^\d+]/', '', (string) ($c['phone']['href'] ?? $c['phone']['label']));
        foreach (($c['phones_extra'] ?? []) as $i => $p) {
            $c['phones_extra'][$i]['href'] = 'tel:' . preg_replace('/[^\d+]/', '', (string) ($p['href'] ?? ''));
        }
        $new['contact'] = $c;
        foreach (($new['social'] ?? []) as $k => $u) {
            if ($u !== '' && !preg_match('#^https://#', $u)) {
                throw new RuntimeException(__t('bad_url', ['name' => $k]));
            }
        }
        foreach ($new as $k => $v) {
            if ($k === 'schema') {
                $site['schema'] = array_merge($site['schema'], $v);
            } else {
                $site[$k] = $v;
            }
        }
        $site['offices'] = ['en' => array_values($off['en'] ?? []), 'ar' => array_values($off['ar'] ?? [])];
        return $site;
    }

    /** Applies a posted home and interface text section (Save and live preview). */
    public static function mergeUi(array $ui, array $keys, array $in): array
    {
        $edited = Tree::clean($in['ui'] ?? []);
        foreach (['en', 'ar'] as $l) {
            foreach ($keys as $k) {
                if (array_key_exists($k, $edited[$l] ?? [])) {
                    $ui[$l][$k] = $edited[$l][$k];
                }
            }
        }
        Media::fixSizes($ui);
        return $ui;
    }

    /** Live preview: renders the unsaved form content as the real public page. Nothing is written. */
    private static function preview(): void
    {
        if (!self::isPost()) {
            http_response_code(405);
            exit;
        }
        $kind = (string) ($_POST['kind'] ?? '');
        $id = (string) ($_POST['id'] ?? '');
        $lang = ($_POST['lang'] ?? '') === 'en' ? 'en' : 'ar';
        $in = json_decode((string) ($_POST['payload'] ?? ''), true);
        $in = is_array($in) ? $in : [];
        $warn = '';
        try {
            if ($kind === 'page' && ($raw = Content::page($id, true)) !== null) {
                Store::overlay("pages/$id.json", self::mergePage($raw, $in, $id));
            } elseif ($kind === 'project' && ($raw = Content::project($id, true)) !== null) {
                Store::overlay("projects/$id.json", self::mergeProject($raw, $in, $id));
            } elseif ($kind === 'ui') {
                $ui = Store::read('ui.json', []);
                $keys = self::uiSections($ui)[(string) ($_POST['s'] ?? '')] ?? [];
                Store::overlay('ui.json', self::mergeUi($ui, $keys, $in));
            } elseif ($kind === 'site') {
                Store::overlay('site.json', self::mergeSite(Content::site(), $in));
            }
        } catch (RuntimeException $e) {
            $warn = $e->getMessage(); // invalid draft: show the last valid stored version and say why
        }
        $html = Site::preview($kind, $id, $lang);
        $base = Config::basePath();
        $head = '<meta name="eh-preview-warn" content="' . e($warn) . '">';
        $html = str_replace('</head>', $head . '</head>', $html);
        $html = str_replace('</body>', '<script src="' . e($base) . '/admin/preview.js"></script></body>', $html);
        header_remove('Content-Security-Policy');
        Security::csp($html, true); // same rules as the public site, and only this admin may frame it
        header('X-Frame-Options: SAMEORIGIN');
        header('Content-Type: text/html; charset=utf-8');
        header('Cache-Control: no-store');
        echo $html;
        exit;
    }

    /** Drag-and-drop order from the list screens: POST ids[] in the new order. Answers 204 (no page reload). */
    private static function applyOrder(string $dir): void
    {
        $items = $dir === 'pages' ? Content::pages(true) : Content::projects(true);
        $ids = [];
        foreach ((array) ($_POST['ids'] ?? []) as $id) {
            if (is_string($id) && isset($items[$id]) && !in_array($id, $ids, true)) {
                $ids[] = $id;
            }
        }
        foreach (array_keys($items) as $k) {
            if (!in_array($k, $ids, true)) {
                $ids[] = $k;
            }
        }
        foreach ($ids as $n => $k) {
            $raw = $items[$k];
            if ((int) ($raw['order'] ?? 0) !== $n + 1) {
                $raw['order'] = $n + 1;
                Store::write("$dir/$k.json", $raw, 'order');
            }
        }
        http_response_code(204);
        exit;
    }

    private static function note(string $what): string
    {
        return $what;
    }

    // ---- auth screens --------------------------------------------------------------------------

    private static function login(): void
    {
        if (!Admin::configured()) {
            Admin::redirect(Admin::url('setup'));
        }
        if (Admin::loggedIn()) {
            Admin::redirect(Admin::url());
        }
        $step2 = Admin::pending2fa();
        if (self::isPost()) {
            Admin::checkCsrf();
            if ($step2 && isset($_POST['code'])) {
                if (Admin::verify2fa((string) $_POST['code'])) {
                    Admin::redirect(Admin::url());
                }
                if (!Admin::pending2fa() || Admin::throttle()['locked']) {
                    unset($_SESSION['pre']);
                    Admin::flash(__t('login_bad'), 'err');
                    Admin::redirect(Admin::url('login'));
                }
                Admin::flash(__t('tfa_bad_code'), 'err');
                Admin::redirect(Admin::url('login'));
            }
            if (Admin::login((string) ($_POST['email'] ?? ''), (string) ($_POST['password'] ?? ''))) {
                Admin::redirect(Admin::url());
            }
            if (Admin::$needs2fa) {
                Admin::redirect(Admin::url('login'));
            }
            Admin::flash(__t('login_bad'), 'err');
            Admin::redirect(Admin::url('login'));
        }
        if (isset($_GET['cancel'])) {
            unset($_SESSION['pre']);
            Admin::redirect(Admin::url('login'));
        }
        Admin::render('login', ['throttle' => Admin::throttle(), 'step2' => $step2], __t('login'));
    }

    private static function dataPubliclyReadable(): bool
    {
        if (!Config::dataIsInsideWebroot()) {
            return false;
        }
        $host = (string) ($_SERVER['HTTP_HOST'] ?? '');
        if ($host === '' || !preg_match('/^[A-Za-z0-9.-]{1,120}(:\d{1,5})?$/', $host)) {
            return false; // never fetch a host name an attacker made up
        }
        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        $rel = substr(Config::dataDir(), strlen(PUBLIC_DIR));
        $url = ($https ? 'https://' : 'http://') . $host . Config::basePath() . $rel . '/site.json';
        $ctx = stream_context_create(['http' => ['timeout' => 3, 'ignore_errors' => true, 'follow_location' => 0], 'ssl' => ['verify_peer' => false, 'verify_peer_name' => false]]);
        $body = @file_get_contents($url, false, $ctx);
        return is_string($body) && $body !== '' && json_decode($body, true) !== null;
    }

    private static function setup(): void
    {
        if (Admin::configured()) {
            Admin::redirect(Admin::url('login'));
        }
        if (self::isPost()) {
            Admin::checkCsrf();
            $pw = (string) ($_POST['password'] ?? '');
            $mail = strtolower(trim((string) ($_POST['email'] ?? '')));
            $err = null;
            if (Admin::throttle()['locked']) {
                $err = __t('locked', ['min' => Admin::throttle()['wait']]);
            } elseif (!Admin::setupKeyOk((string) ($_POST['key'] ?? ''))) {
                Admin::recordFailure();
                Security::log('setup_bad_key');
                $err = __t('setup_badkey');
            } elseif (!Admin::validEmail($mail)) {
                $err = __t('bad_email');
            } elseif ($pw !== (string) ($_POST['password2'] ?? '')) {
                $err = __t('pw_mismatch');
            } elseif (($pr = Admin::passwordProblem($pw, $mail)) !== null) {
                $err = __t($pr);
            } elseif (self::dataPubliclyReadable()) {
                $err = __t('data_readable');
            }
            if ($err !== null) {
                Admin::flash($err, 'err');
                Admin::redirect(Admin::url('setup'));
            }
            Admin::savePassword($pw, $mail);
            Security::log('setup_done');
            @unlink(Admin::setupKeyFile());
            Admin::login($mail, $pw);
            Admin::flash(__t('setup_done'));
            Admin::redirect(Admin::url());
        }
        Admin::render('setup', ['hasKey' => is_file(Admin::setupKeyFile())], __t('setup_title'));
    }

    // ---- dashboard -----------------------------------------------------------------------------

    private static function dash(): void
    {
        $recent = [];
        foreach (Store::historyFiles() as $rel) {
            foreach (array_slice(array_filter(Store::history($rel), static fn($h) => $h['note'] !== 'order'), 0, 3) as $h) {
                $recent[] = ['time' => str_replace('T', ' ', substr($h['time'], 0, 16)), 'file' => $rel, 'note' => $h['note']];
            }
        }
        usort($recent, static fn($a, $b) => strcmp($b['time'], $a['time']));
        $w = [];
        if (Config::dataIsInsideWebroot()) {
            $w[] = __t('data_inside_warn');
        }
        if (empty(Admin::auth()['totp']['on'])) {
            $w[] = __t('tfa_recommend');
        }
        if (!Cards::available()) {
            $w[] = __t('no_gd');
        }
        if (is_file(Admin::setupKeyFile())) {
            $w[] = __t('setup_key_left');
        }
        Admin::render('dash', [
            'stats' => ['projects' => count(Content::projects(true)), 'pages' => count(Content::pages(true)), 'uploads' => count(Media::library('uploads')), 'warnings' => $w],
            'recent' => array_slice($recent, 0, 12),
        ], __t('nav_dash'));
    }

    // ---- site & contact ------------------------------------------------------------------------

    private static function siteEditable(array $site): array
    {
        $e = array_intersect_key($site, array_flip(['contact', 'social', 'schema', 'llms']));
        unset($e['schema']['last_modified']);
        return $e;
    }

    private static function site(): void
    {
        $site = Content::site();
        $back = Admin::url('site');
        if (self::isPost()) {
            $in = self::payload($back);
            try {
                $site = self::mergeSite($site, $in);
            } catch (RuntimeException $e) {
                Admin::flash($e->getMessage(), 'err');
                Admin::redirect($back);
            }
            Store::write('site.json', $site, 'Edited site and contact details');
            Admin::flash(__t('saved_live'));
            Admin::redirect($back);
        }
        $html = '<h2>' . e(__t('offices')) . '</h2>' . Tree::paired('offices', $site['offices']['en'] ?? [], $site['offices']['ar'] ?? [])
            . '<h2>' . e(__t('site_details')) . '</h2>' . Tree::single('site', self::siteEditable($site));
        Admin::render('editor', ['heading' => __t('nav_site'), 'treeHtml' => $html, 'action' => $back, 'back' => Admin::url(), 'extra' => ['preview' => ['kind' => 'site'], 'history' => 'site.json', 'before' => '<p class="muted">' . e(__t('site_help')) . '</p>']], __t('nav_site'));
    }

    // ---- home & UI text ------------------------------------------------------------------------

    /** @return array<string,string[]> section id => top-level keys */
    private static function uiSections(array $ui): array
    {
        $skip = ['lang', 'dir', 'locale', 'altLocale'];
        $secs = ['_general' => []];
        foreach ($ui['en'] ?? [] as $k => $v) {
            if (in_array($k, $skip, true)) {
                continue;
            }
            if (is_array($v)) {
                $secs[$k] = [$k];
            } else {
                $secs['_general'][] = $k;
            }
        }
        return array_filter($secs);
    }

    private static function ui(): void
    {
        $ui = Store::read('ui.json', []);
        $secs = self::uiSections($ui);
        $s = (string) ($_GET['s'] ?? array_key_first($secs));
        if (!isset($secs[$s])) {
            $s = (string) array_key_first($secs);
        }
        $back = Admin::url('ui', ['s' => $s]);
        $keys = $secs[$s];
        if (self::isPost()) {
            $in = self::payload($back);
            $ui = self::mergeUi($ui, $keys, $in);
            Store::write('ui.json', $ui, 'Edited home / interface text: ' . $s);
            Admin::flash(__t('saved_live'));
            Admin::redirect($back);
        }
        $en = array_intersect_key($ui['en'] ?? [], array_flip($keys));
        $ar = array_intersect_key($ui['ar'] ?? [], array_flip($keys));
        $menu = '<p class="tabs wrap">';
        foreach (array_keys($secs) as $id) {
            $menu .= '<a href="' . e(Admin::url('ui', ['s' => $id])) . '"' . ($id === $s ? ' class="on"' : '') . '>' . e($id === '_general' ? __t('general') : Tree::label($id)) . '</a>';
        }
        $menu .= '</p>';
        Admin::render('editor', ['heading' => __t('nav_ui'), 'treeHtml' => Tree::paired('ui', $en, $ar), 'action' => $back, 'back' => Admin::url(), 'extra' => ['preview' => ['kind' => 'ui', 's' => $s], 'before' => '<p class="muted">' . e(__t('ui_help')) . '</p>' . $menu, 'history' => 'ui.json', 'view' => url('/')]], __t('nav_ui'));
    }

    // ---- pages ---------------------------------------------------------------------------------

    private static function pageTemplate(string $id, string $titleEn, string $titleAr): array
    {
        $mk = static fn(string $t, bool $ar): array => [
            'id' => $id,
            'seo' => [
                'title' => $t . ' | EVENTS HUB', 'description' => $ar ? 'اكتب وصف الصفحة هنا (نحو 150 حرفاً).' : 'Write the page description here (about 150 characters).',
                'breadcrumbName' => $t, 'shareImage' => 'photos/events-hub-proposed-mockup/booth-corner.jpg',
                'shareAlt' => ($ar ? 'شعار EVENTS HUB فوق صورة الصفحة' : 'EVENTS HUB logo over the page photo'),
            ],
            'hero' => [
                'eyebrow' => $ar ? 'دليل' : 'Guide', 'title' => $t, 'lede' => '', 'specsLabel' => $ar ? 'ملخص' : 'At a glance',
                'specs' => [['label' => $ar ? 'الخدمة' : 'Service', 'value' => $ar ? 'تصميم وتنفيذ أجنحة المعارض' : 'Exhibition stand design and build']],
            ],
            'blocks' => [['type' => 'text', 'title' => $t, 'paragraphs' => ['']]],
            'related' => [],
            'cta' => [
                'script' => $ar ? 'شركاؤكم' : 'your partners', 'title' => $ar ? 'جاهزون لجناحكم القادم؟' : 'Ready for your next stand?',
                'text' => $ar ? 'أرسل مخطط الأرضية وتواريخ المعرض، ونعود إليك بتوجّه للتصميم.' : 'Send the floor plan and show dates. We reply with a concept direction.',
                'primary' => $ar ? 'ابدأ طلبك' : 'Start a brief', 'whatsapp' => $ar ? 'راسلنا عبر واتساب' : 'Message us on WhatsApp',
                'whatsappText' => $ar ? 'مرحباً EVENTS HUB، أودّ الحصول على عرض سعر لجناح.' : "Hi EVENTS HUB, I'd like a quote for a stand.",
            ],
        ];
        return ['id' => $id, 'order' => self::nextOrder(Content::pages(true)), 'published' => false, 'nav_title' => ['en' => $titleEn, 'ar' => $titleAr], 'schema_service' => '', 'en' => $mk($titleEn, false), 'ar' => $mk($titleAr, true)];
    }

    private static function pages(): void
    {
        $back = Admin::url('pages');
        if (self::isPost()) {
            $act = (string) ($_POST['act'] ?? '');
            $id = (string) ($_POST['id'] ?? '');
            if ($act === 'create') {
                $id = self::slugify($id);
                $reserved = ['admin', 'en', 'ar', 'projects', 'assets', 'sitemap', 'robots', 'llms', 'manifest'];
                if (strlen($id) < 2 || in_array($id, $reserved, true) || Content::page($id, true) !== null || Content::project($id, true) !== null) {
                    Admin::flash(__t('slug_taken'), 'err');
                    Admin::redirect($back);
                }
                $te = Sanitize::plain($_POST['title_en'] ?? '');
                $ta = Sanitize::plain($_POST['title_ar'] ?? '');
                if ($te === '' || $ta === '') {
                    Admin::flash(__t('titles_needed'), 'err');
                    Admin::redirect($back);
                }
                $raw = self::pageTemplate($id, $te, $ta);
                Store::write("pages/$id.json", $raw, 'Created page');
                self::dropRedirect($id);
                Cards::forPage($raw);
                Admin::flash(__t('page_created'));
                Admin::redirect(Admin::url('page', ['id' => $id]));
            }
            if ($act === 'order') {
                self::applyOrder('pages');
            }
            $raw = Content::page($id, true);
            if ($raw === null) {
                Admin::redirect($back);
            }
            if ($act === 'up' || $act === 'down') {
                self::reorder('pages', $id, $act);
            } elseif ($act === 'toggle') {
                $raw['published'] = empty($raw['published']);
                Store::write("pages/$id.json", $raw, $raw['published'] ? 'Published' : 'Hidden');
            } elseif ($act === 'delete') {
                $to = (string) ($_POST['redirect'] ?? '/');
                if (!preg_match('#^/[a-z0-9/-]*$#', $to)) {
                    $to = '/';
                }
                $site = Content::site();
                $site['redirects'][$id] = $to;
                Store::write('site.json', $site, 'Redirect for deleted page ' . $id);
                Store::delete("pages/$id.json", 'Deleted page');
                Cards::remove('page', $id);
                Admin::flash(__t('page_deleted'));
            }
            Admin::redirect($back);
        }
        $targets = [];
        foreach (Content::pages(true) as $pid => $p) {
            $targets[$pid] = (string) ($p['nav_title'][Admin::$lang] ?? $pid);
        }
        Admin::render('pages', ['pages' => Content::pages(true), 'showNew' => isset($_GET['new']), 'targets' => $targets], __t('nav_pages'));
    }

    private static function dropRedirect(string $key): void
    {
        $site = Content::site();
        if (isset($site['redirects'][$key])) {
            unset($site['redirects'][$key]);
            Store::write('site.json', $site, 'Removed redirect ' . $key);
        }
    }

    private static function page(): void
    {
        $id = (string) ($_GET['id'] ?? '');
        $raw = Content::page($id, true);
        if ($raw === null) {
            Admin::redirect(Admin::url('pages'));
        }
        $back = Admin::url('page', ['id' => $id]);
        if (self::isPost()) {
            $in = self::payload($back);
            try {
                $raw = self::mergePage($raw, $in, $id);
            } catch (RuntimeException $e) {
                Admin::flash($e->getMessage(), 'err');
                Admin::redirect($back);
            }
            Store::write("pages/$id.json", $raw, 'Edited page ' . $id);
            Cards::forPage($raw);
            Admin::flash(__t('saved_live'));
            Admin::redirect($back);
        }
        $meta = ['published' => !empty($raw['published']), 'nav_title' => $raw['nav_title'] ?? [], 'schema_service' => $raw['schema_service'] ?? ''];
        $html = '<h2>' . e(__t('page_settings')) . '</h2>' . Tree::single('meta', $meta)
            . AdminSeo::panel($id, $raw, 'page')
            . '<h2>' . e(__t('page_content')) . '</h2>' . Tree::paired('lang', $raw['en'] ?? [], $raw['ar'] ?? [], ['exclude' => ['id', 'seo']]);
        Admin::render('editor', [
            'heading' => (string) ($raw['nav_title'][Admin::$lang] ?? $id), 'treeHtml' => $html, 'action' => $back, 'back' => Admin::url('pages'),
            'extra' => ['preview' => ['kind' => 'page', 'id' => $id], 'history' => "pages/$id.json", 'view' => url(path_page(Admin::$lang, $id)), 'before' => '<p class="muted">' . e(__t('page_help')) . '</p>'],
        ], __t('nav_pages'));
    }

    // ---- projects ------------------------------------------------------------------------------

    private static function projects(): void
    {
        $back = Admin::url('projects');
        if (self::isPost()) {
            $act = (string) ($_POST['act'] ?? '');
            $slug = (string) ($_POST['slug'] ?? '');
            if ($act === 'order') {
                self::applyOrder('projects');
            }
            $raw = Content::project($slug, true);
            if ($raw === null) {
                Admin::redirect($back);
            }
            if ($act === 'up' || $act === 'down') {
                self::reorder('projects', $slug, $act);
            } elseif ($act === 'toggle') {
                $raw['published'] = empty($raw['published']);
                Store::write("projects/$slug.json", $raw, $raw['published'] ? 'Published' : 'Hidden');
            } elseif ($act === 'delete') {
                $site = Content::site();
                $site['redirects']['projects/' . $slug] = '/';
                Store::write('site.json', $site, 'Redirect for deleted project ' . $slug);
                Store::delete("projects/$slug.json", 'Deleted project');
                Cards::remove('project', $slug);
                Admin::flash(__t('project_deleted'));
            }
            Admin::redirect($back);
        }
        Admin::render('projects', ['projects' => Content::projects(true)], __t('nav_projects'));
    }

    /** @return array{0:string[],1:string[]} stored paths, error keys */
    private static function storeUploads(array $files): array
    {
        $paths = [];
        $errs = [];
        $n = is_array($files['name'] ?? null) ? count($files['name']) : 0;
        for ($i = 0; $i < $n; $i++) {
            if (($files['error'][$i] ?? 0) === UPLOAD_ERR_NO_FILE) {
                continue;
            }
            try {
                $r = Media::store(['tmp_name' => $files['tmp_name'][$i], 'error' => $files['error'][$i], 'size' => $files['size'][$i], 'name' => $files['name'][$i]]);
                $paths[] = $r['path'];
            } catch (RuntimeException $e) {
                $errs[] = $files['name'][$i] . ': ' . __t('up_' . $e->getMessage());
            }
        }
        return [$paths, $errs];
    }

    private static function newProjectNode(string $lang, array $v, array $images): array
    {
        $ar = $lang === 'ar';
        $title = $v['title_' . $lang];
        $st = $v['status'];
        $label = $ar ? ($st === 'proposed' ? 'مقترح' : 'منجز') : ($st === 'proposed' ? 'Proposed' : 'Accomplished');
        $site = Content::site();
        $num = (string) $site['contact']['whatsapp_number'];
        $wa = 'https://wa.me/' . $num . '?text=' . uri_component($ar ? "مرحباً EVENTS HUB، شاهدت مشروع {$title} وأودّ الحصول على عرض سعر لجناح." : "Hi EVENTS HUB, I saw the {$title} project and I'd like a quote for a stand.");
        $gallery = [];
        foreach ($images as $i => $path) {
            $f = Media::resolve($path);
            $info = $f ? @getimagesize($f) : false;
            $gallery[] = [
                'src' => $path, 'alt' => $title . ($ar ? ': صورة ' : ': photo ') . ($i + 1), 'width' => (int) ($info[0] ?? 0), 'height' => (int) ($info[1] ?? 0),
                'layout' => $i === 0 ? ['full'] : ['half'], 'tag' => sprintf('%02d', $i + 1), 'title' => $title, 'kind' => '',
            ];
        }
        $img = ['src' => $gallery[0]['src'], 'alt' => $gallery[0]['alt'], 'width' => $gallery[0]['width'], 'height' => $gallery[0]['height']];
        $lede = $v['lede_' . $lang] !== '' ? $v['lede_' . $lang] : ($ar ? "مشروع {$title} من EVENTS HUB." : "{$title} by EVENTS HUB.");
        $event = $v['event_' . $lang] !== '' ? $v['event_' . $lang] : $title;
        $city = $v['city_' . $lang];
        $client = $v['client_en'] !== '' ? $v['client_en'] : 'Dash Marketing';
        return [
            'slug' => $v['slug'], 'lang' => $lang,
            'seo' => ['title' => $title . ' | EVENTS HUB', 'description' => $lede, 'image' => $img, 'breadcrumbName' => $title],
            'crumbs' => ['label' => $ar ? 'مسار التنقل' : 'Breadcrumb', 'home' => 'EVENTS HUB', 'projects' => $ar ? 'أعمالنا' : 'Projects', 'current' => $title],
            'hero' => [
                'eyebrow' => $label . ' · ' . ($ar ? 'جناح معرض' : 'Exhibition stand'), 'title' => $title, 'lede' => $lede, 'specsLabel' => $label,
                'specs' => [
                    ['label' => $ar ? 'الحالة' : 'Status', 'value' => $label], ['label' => $ar ? 'المعرض' : 'Event', 'value' => $event],
                    ['label' => $ar ? 'المدينة' : 'City', 'value' => $city], ['label' => $ar ? 'التنفيذ' : 'Produced by', 'value' => $ar ? 'داش ماركتنغ' : $client],
                ],
            ],
            'galleryLabel' => $title . ($ar ? ': الصور' : ': photos'),
            'gallery' => $gallery, 'sections' => [],
            'cta' => [
                'script' => $ar ? 'علامتك' : 'your brand', 'title' => $ar ? 'جناحك القادم في المعرض؟' : 'Next stand on the floor?',
                'text' => $ar ? 'أرسل مخطط الأرضية وتواريخ المعرض، ونعود إليك بتوجّه للتصميم.' : 'Send the floor plan and show dates. We reply with a concept direction.',
                'primary' => $ar ? 'ابدأ طلبك' : 'Start a brief', 'whatsapp' => $ar ? 'راسلنا عبر واتساب' : 'Message us on WhatsApp', 'whatsappHref' => $wa,
            ],
            'more' => [],
            'card' => ['image' => $img, 'tag' => $label, 'title' => $title, 'subtitle' => trim($event . ($city !== '' ? ' · ' . $city : '')), 'blurb' => $lede],
        ];
    }

    private static function projectNew(): void
    {
        $back = Admin::url('project-new');
        $old = [];
        if (self::isPost()) {
            $keys = ['title_en', 'title_ar', 'slug', 'status', 'event_en', 'event_ar', 'city_en', 'city_ar', 'client_en', 'lede_en', 'lede_ar'];
            $v = [];
            foreach ($keys as $k) {
                $v[$k] = strpos($k, 'lede_') === 0 ? Sanitize::text($_POST[$k] ?? '') : Sanitize::plain($_POST[$k] ?? '');
            }
            $old = $v;
            $v['slug'] = self::slugify($v['slug'] !== '' ? $v['slug'] : $v['title_en']);
            $v['status'] = $v['status'] === 'proposed' ? 'proposed' : 'accomplished';
            $err = null;
            if ($v['title_en'] === '' || $v['title_ar'] === '') {
                $err = __t('titles_needed');
            } elseif (strlen($v['slug']) < 3 || Content::project($v['slug'], true) !== null || Content::page($v['slug'], true) !== null) {
                $err = __t('slug_taken');
            }
            [$paths, $errs] = self::storeUploads($_FILES['photos'] ?? []);
            foreach ($errs as $e) {
                Admin::flash($e, 'err');
            }
            if ($err === null && !$paths) {
                $err = __t('need_photo');
            }
            if ($err !== null) {
                Admin::flash($err, 'err');
                $_SESSION['old_project'] = $old;
                Admin::redirect($back);
            }
            $raw = [
                'slug' => $v['slug'], 'order' => self::nextOrder(Content::projects(true)), 'published' => true, 'status' => $v['status'],
                'en' => self::newProjectNode('en', $v, $paths), 'ar' => self::newProjectNode('ar', $v, $paths),
            ];
            Store::write('projects/' . $v['slug'] . '.json', $raw, 'Created project');
            self::dropRedirect('projects/' . $v['slug']);
            Cards::forProject($raw);
            Admin::flash(__t('project_created'));
            Admin::redirect(Admin::url('project', ['slug' => $v['slug']]));
        }
        $old = $_SESSION['old_project'] ?? [];
        unset($_SESSION['old_project']);
        Admin::render('project_new', ['old' => $old], __t('add_project'));
    }

    private static function project(): void
    {
        $slug = (string) ($_GET['slug'] ?? '');
        $raw = Content::project($slug, true);
        if ($raw === null) {
            Admin::redirect(Admin::url('projects'));
        }
        $back = Admin::url('project', ['slug' => $slug]);
        if (self::isPost()) {
            $in = self::payload($back);
            try {
                $raw = self::mergeProject($raw, $in, $slug);
            } catch (RuntimeException $e) {
                Admin::flash($e->getMessage(), 'err');
                Admin::redirect($back);
            }
            Store::write("projects/$slug.json", $raw, 'Edited project ' . $slug);
            Cards::forProject($raw);
            Admin::flash(__t('saved_live'));
            Admin::redirect($back);
        }
        $meta = ['published' => !empty($raw['published']), 'status' => $raw['status'] ?? 'accomplished'];
        $html = '<h2>' . e(__t('page_settings')) . '</h2>' . Tree::single('meta', $meta)
            . AdminSeo::panel($slug, $raw, 'project')
            . '<h2>' . e(__t('page_content')) . '</h2>' . Tree::paired('lang', $raw['en'] ?? [], $raw['ar'] ?? [], ['exclude' => ['slug', 'lang', 'seo']]);
        Admin::render('editor', [
            'heading' => plain($raw[Admin::$lang]['card']['title'] ?? $slug), 'treeHtml' => $html, 'action' => $back, 'back' => Admin::url('projects'),
            'extra' => ['preview' => ['kind' => 'project', 'id' => $slug], 'history' => "projects/$slug.json", 'view' => url(path_project(Admin::$lang, $slug)), 'before' => '<p class="muted">' . e(__t('project_help')) . '</p>'],
        ], __t('nav_projects'));
    }

    // ---- media ---------------------------------------------------------------------------------

    /** @return array<string,string[]> path => content files that mention it */
    private static function usageMap(array $paths): array
    {
        $files = ['site.json', 'ui.json'];
        foreach (Store::ids('pages') as $id) {
            $files[] = "pages/$id.json";
        }
        foreach (Store::ids('projects') as $id) {
            $files[] = "projects/$id.json";
        }
        $blobs = [];
        foreach ($files as $rel) {
            $raw = @file_get_contents(Store::path($rel));
            if ($raw !== false) {
                $blobs[$rel] = $raw;
            }
        }
        $out = [];
        foreach ($paths as $p) {
            foreach ($blobs as $rel => $b) {
                if (strpos($b, '"' . $p . '"') !== false) {
                    $out[$p][] = $rel;
                }
            }
        }
        return $out;
    }

    private static function media(): void
    {
        $back = Admin::url('media');
        if (self::isPost()) {
            $act = (string) ($_POST['act'] ?? '');
            if ($act === 'upload') {
                [$paths, $errs] = self::storeUploads($_FILES['photos'] ?? []);
                foreach ($errs as $e) {
                    Admin::flash($e, 'err');
                }
                if ($paths) {
                    Admin::flash(__t('uploaded', ['n' => count($paths)]));
                }
            } elseif ($act === 'delete') {
                Admin::flash(Media::delete((string) ($_POST['path'] ?? '')) ? __t('image_deleted') : __t('in_use'), Media::resolve((string) ($_POST['path'] ?? '')) === null ? 'ok' : 'err');
            }
            Admin::redirect($back);
        }
        $tab = ($_GET['tab'] ?? '') === 'photos' ? 'photos' : 'uploads';
        $uploads = Media::library('uploads');
        $photos = Media::library('photos');
        $list = $tab === 'photos' ? $photos : $uploads;
        Admin::render('media', ['uploads' => $uploads, 'photos' => $photos, 'tab' => $tab, 'usage' => self::usageMap(array_column($list, 'path'))], __t('nav_media'));
    }

    /** JSON for the image picker (GET = library, POST = upload one file). */
    private static function mediaApi(): void
    {
        if (self::isPost()) {
            try {
                $r = Media::store($_FILES['file'] ?? ['error' => UPLOAD_ERR_NO_FILE]);
                Admin::json(['ok' => true] + $r);
            } catch (RuntimeException $e) {
                Admin::json(['ok' => false, 'error' => __t('up_' . $e->getMessage())], 422);
            }
        }
        $strip = static fn(array $l): array => array_map(static fn($m) => ['path' => $m['path'], 'w' => $m['width'], 'h' => $m['height']], array_slice($l, 0, 400));
        Admin::json(['uploads' => $strip(Media::library('uploads')), 'photos' => $strip(Media::library('photos'))]);
    }

    // ---- history -------------------------------------------------------------------------------

    private static function flatten($v, string $p = '', array &$out = []): array
    {
        if (is_array($v)) {
            foreach ($v as $k => $x) {
                self::flatten($x, $p === '' ? (string) $k : $p . '.' . $k, $out);
            }
            if ($v === []) {
                $out[$p] = '[]';
            }
        } else {
            $out[$p] = is_bool($v) ? ($v ? 'true' : 'false') : (string) $v;
        }
        return $out;
    }

    private static function history(): void
    {
        $back = Admin::url('history');
        if (self::isPost()) {
            $act = (string) ($_POST['act'] ?? '');
            if ($act === 'restore') {
                $file = (string) ($_POST['file'] ?? '');
                $content = Store::historyContent($file, (string) ($_POST['id'] ?? ''));
                if (is_array($content)) {
                    Store::write($file, $content, 'Restored version ' . $_POST['id']);
                    if (strpos($file, 'projects/') === 0 && isset($content['slug'])) {
                        Cards::forProject($content);
                    } elseif (strpos($file, 'pages/') === 0 && isset($content['id'])) {
                        Cards::forPage($content);
                    }
                    Admin::flash(__t('restored'));
                    Admin::redirect(Admin::url('history', ['file' => $file]));
                }
                Admin::flash(__t('err_generic'), 'err');
            } elseif ($act === 'backup') {
                self::backup();
            }
            Admin::redirect($back);
        }
        $files = [];
        foreach (Store::historyFiles() as $rel) {
            $files[] = ['rel' => $rel, 'n' => count(Store::history($rel)), 'deleted' => !is_file(Store::path($rel))];
        }
        $file = (string) ($_GET['file'] ?? '');
        $entries = [];
        $diff = [];
        $sel = (string) ($_GET['sel'] ?? '');
        if ($file !== '' && in_array($file, array_column($files, 'rel'), true)) {
            $entries = Store::history($file);
            if ($sel !== '') {
                $old = Store::historyContent($file, $sel);
                $cur = Store::read($file, []);
                if (is_array($old)) {
                    $a = self::flatten($old);
                    $b = self::flatten($cur);
                    foreach (array_unique(array_merge(array_keys($a), array_keys($b))) as $k) {
                        if (($a[$k] ?? null) !== ($b[$k] ?? null)) {
                            $diff[] = ['path' => $k, 'old' => mb_substr((string) ($a[$k] ?? '—'), 0, 140), 'new' => mb_substr((string) ($b[$k] ?? '—'), 0, 140)];
                        }
                    }
                }
            }
        } else {
            $file = '';
        }
        Admin::render('history', compact('files', 'file', 'entries', 'diff', 'sel'), __t('nav_history'));
    }

    private static function backup(): void
    {
        if (!class_exists('ZipArchive')) {
            Admin::flash(__t('no_zip'), 'err');
            return;
        }
        $tmp = tempnam(sys_get_temp_dir(), 'ehb');
        $zip = new ZipArchive();
        if ($tmp === false || $zip->open($tmp, ZipArchive::OVERWRITE) !== true) {
            Admin::flash(__t('err_generic'), 'err');
            return;
        }
        $add = static function (string $dir, string $prefix, array $skip) use ($zip): void {
            if (!is_dir($dir)) {
                return;
            }
            $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
            foreach ($it as $f) {
                /** @var SplFileInfo $f */
                $rel = str_replace('\\', '/', substr($f->getPathname(), strlen($dir) + 1));
                $top = explode('/', $rel)[0];
                if (!$f->isFile() || in_array($top, $skip, true) || in_array($rel, $skip, true)) {
                    continue;
                }
                $zip->addFile($f->getPathname(), $prefix . $rel);
            }
        };
        $add(Config::dataDir(), 'data/', ['sessions', 'cache', 'logs', '.lock', 'admin.json', 'login-throttle.json']);
        $add(Media::uploadsDir(), 'uploads/', ['.htaccess']);
        $zip->close();
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="events-hub-backup-' . date('Y-m-d-His') . '.zip"');
        header('Content-Length: ' . filesize($tmp));
        readfile($tmp);
        @unlink($tmp);
        exit;
    }

    // ---- two-step verification -----------------------------------------------------------------

    private static function twoFactor(string $act): void
    {
        $a = Admin::auth();
        $pwOk = password_verify((string) ($_POST['current'] ?? ''), (string) ($a['hash'] ?? ''));
        if ($act === '2fa_start') {
            $_SESSION['totp_new'] = TwoFactor::newSecret();
            return;
        }
        if ($act === '2fa_cancel') {
            unset($_SESSION['totp_new']);
            return;
        }
        if (Admin::throttle()['locked']) {
            Admin::flash(__t('locked', ['min' => Admin::throttle()['wait']]), 'err');
            return;
        }
        if (!$pwOk) {
            Admin::recordFailure();
            Security::log('account_bad_password');
            Admin::flash(__t('login_bad'), 'err');
            return;
        }
        if ($act === '2fa_enable') {
            $secret = (string) ($_SESSION['totp_new'] ?? '');
            $last = 0;
            if ($secret === '' || !TwoFactor::check($secret, (string) ($_POST['code'] ?? ''), $last)) {
                Admin::recordFailure();
                Admin::flash(__t('tfa_bad_code'), 'err');
                return;
            }
            $codes = TwoFactor::recoveryCodes();
            $a['totp'] = ['on' => true, 'secret' => $secret, 'last' => $last];
            $a['recovery'] = array_map([TwoFactor::class, 'hashRecovery'], $codes);
            Admin::writeAuth($a);
            unset($_SESSION['totp_new']);
            $_SESSION['recovery_show'] = $codes;
            Security::log('2fa_enabled');
            Admin::endOtherSessions();
            Admin::flash(__t('tfa_enabled'));
        } elseif ($act === '2fa_codes' && !empty($a['totp']['on'])) {
            $codes = TwoFactor::recoveryCodes();
            $a['recovery'] = array_map([TwoFactor::class, 'hashRecovery'], $codes);
            Admin::writeAuth($a);
            $_SESSION['recovery_show'] = $codes;
            Security::log('2fa_recovery_renewed');
        } elseif ($act === '2fa_disable' && !empty($a['totp']['on'])) {
            $last = (int) ($a['totp']['last'] ?? 0);
            if (!TwoFactor::check((string) $a['totp']['secret'], (string) ($_POST['code'] ?? ''), $last)) {
                Admin::recordFailure();
                Admin::flash(__t('tfa_bad_code'), 'err');
                return;
            }
            unset($a['totp'], $a['recovery']);
            Admin::writeAuth($a);
            Security::log('2fa_disabled');
            Admin::flash(__t('tfa_disabled'));
        }
    }

    // ---- settings ------------------------------------------------------------------------------

    private static function settings(): void
    {
        $back = Admin::url('settings');
        $cfgFile = Config::dataDir() . '/config.json';
        if (self::isPost()) {
            $act = (string) ($_POST['act'] ?? '');
            if ($act === 'account') {
                $a = Admin::auth();
                $new = (string) ($_POST['password'] ?? '');
                $mail = strtolower(trim((string) ($_POST['email'] ?? '')));
                if (Admin::throttle()['locked']) {
                    Admin::flash(__t('locked', ['min' => Admin::throttle()['wait']]), 'err');
                } elseif (!$a || !password_verify((string) ($_POST['current'] ?? ''), (string) ($a['hash'] ?? ''))) {
                    Admin::recordFailure();
                    Security::log('account_bad_password');
                    Admin::flash(__t('login_bad'), 'err');
                } elseif (!Admin::validEmail($mail)) {
                    Admin::flash(__t('bad_email'), 'err');
                } elseif ($new !== '' && $new !== (string) ($_POST['password2'] ?? '')) {
                    Admin::flash(__t('pw_mismatch'), 'err');
                } elseif ($new !== '' && ($pr = Admin::passwordProblem($new, $mail)) !== null) {
                    Admin::flash(__t($pr), 'err');
                } else {
                    if ($new !== '') {
                        Admin::savePassword($new, $mail);
                        Security::log('password_changed');
                        Admin::endOtherSessions();
                    } else {
                        Admin::saveEmail($mail);
                        Security::log('email_changed');
                    }
                    Admin::flash(__t('account_saved'));
                }
            } elseif (strpos($act, '2fa_') === 0) {
                self::twoFactor($act);
            } elseif ($act === 'noindex') {
                $cfg = is_file($cfgFile) ? (json_decode((string) file_get_contents($cfgFile), true) ?: []) : [];
                $cfg['noindex'] = !empty($_POST['noindex']);
                file_put_contents($cfgFile, json_encode($cfg), LOCK_EX);
                Store::bump();
                Admin::flash(__t('saved'));
            } elseif ($act === 'purge') {
                Store::bump();
                Admin::flash(__t('cache_cleared'));
            } elseif ($act === 'cards') {
                $n = 0;
                foreach (Content::projects(true) as $raw) {
                    $n += count(Cards::forProject($raw));
                }
                foreach (Content::pages(true) as $raw) {
                    $n += count(Cards::forPage($raw));
                }
                Admin::flash(__t('cards_done', ['n' => $n]));
            }
            Admin::redirect($back);
        }
        $info = [
            'si_php' => PHP_VERSION,
            'si_gd' => function_exists('imagecreatetruecolor') ? 'GD ' . (function_exists('gd_info') ? (gd_info()['GD Version'] ?? '') : '') . (function_exists('imagewebp') ? ' + WebP' : '') : __t('missing'),
            'si_zip' => class_exists('ZipArchive') ? 'ZipArchive' : __t('missing'),
            'si_upload' => ini_get('upload_max_filesize') . ' / ' . ini_get('post_max_size'),
            'si_data' => Config::dataDir() . (Config::dataIsInsideWebroot() ? '  (' . __t('inside_webroot') . ')' : '  (' . __t('outside_webroot') . ')'),
            'si_writable' => is_writable(Config::dataDir()) && (is_dir(Media::uploadsDir()) ? is_writable(Media::uploadsDir()) : is_writable(PUBLIC_DIR . '/assets')) ? 'OK' : __t('not_writable'),
        ];
        $auth = Admin::auth();
        $pend = (string) ($_SESSION['totp_new'] ?? '');
        $tfa = ['on' => !empty($auth['totp']['on']), 'pending' => $pend, 'uri' => $pend !== '' ? TwoFactor::uri($pend, Admin::email(), 'EVENTS HUB') : '', 'group' => $pend !== '' ? TwoFactor::group($pend) : '', 'left' => count((array) ($auth['recovery'] ?? [])), 'codes' => $_SESSION['recovery_show'] ?? []];
        unset($_SESSION['recovery_show']);
        Admin::render('settings', ['info' => $info, 'noindex' => Content::flag('noindex'), 'email' => Admin::email(), 'tfa' => $tfa, 'seclog' => Security::recent(12)], __t('nav_settings'));
    }
}
