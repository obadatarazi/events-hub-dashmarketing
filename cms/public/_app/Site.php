<?php
declare(strict_types=1);

/** Front controller: URL → page. Same public URLs as the old static site. */
final class Site
{
    private const FILES = [
        'sitemap.xml' => ['sitemap', 'application/xml; charset=utf-8'],
        'robots.txt' => ['robots', 'text/plain; charset=utf-8'],
        'llms.txt' => ['llms', 'text/plain; charset=utf-8'],
        'llms-full.txt' => ['llmsFull', 'text/plain; charset=utf-8'],
        'manifest.webmanifest' => ['manifest', 'application/manifest+json; charset=utf-8'],
    ];

    /** True while the admin renders a draft for the live preview (no analytics, noindex). */
    public static bool $preview = false;

    /** Renders one page from the (overlaid) draft content. kind: page | project | anything else = home. */
    public static function preview(string $kind, string $id, string $lang): string
    {
        self::$preview = true;
        if ($kind === 'page' && ($raw = Content::page($id, true)) !== null) {
            return self::landing($raw, $lang);
        }
        if ($kind === 'project' && ($raw = Content::project($id, true)) !== null) {
            return self::project($raw, $lang);
        }
        return self::home($lang);
    }

    public static function handle(): void
    {
        try {
            self::dispatch();
        } catch (Throwable $t) {
            self::logError($t);
            http_response_code(500);
            header('Content-Type: text/html; charset=utf-8');
            header('Cache-Control: no-store');
            echo '<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Error</title><p style="font:16px sans-serif;padding:2rem">Something went wrong. Please try again in a moment.</p>';
        }
    }

    private static function dispatch(): void
    {
        Security::common();
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        if ($method !== 'GET' && $method !== 'HEAD') {
            header('Allow: GET, HEAD');
            http_response_code(405);
            return;
        }
        $uri = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
        $uri = rawurldecode($uri);
        $base = Config::basePath();
        if ($base !== '' && strpos($uri, $base) === 0) {
            $uri = substr($uri, strlen($base));
        }
        if ($uri === '' || $uri[0] !== '/' || strpos($uri, '..') !== false || strpos($uri, "\0") !== false) {
            self::notFound('ar');
            return;
        }
        $clean = preg_replace('#/{2,}#', '/', $uri) ?? $uri;
        $trim = trim($clean, '/');
        $segs = $trim === '' ? [] : explode('/', $trim);

        // generated machine-readable files
        if (count($segs) === 1 && isset(self::FILES[$segs[0]])) {
            [$method, $type] = self::FILES[$segs[0]];
            self::respond(static fn() => Generators::$method(), $type, 'file:' . $segs[0]);
            return;
        }

        // legacy /ar/... → the Arabic URL (Arabic is the unprefixed default)
        if ($segs && $segs[0] === 'ar') {
            $rest = '/' . implode('/', array_slice($segs, 1));
            self::redirect(url($rest === '/' ? '/' : rtrim($rest, '/') . '/'));
            return;
        }

        $lang = 'ar';
        if ($segs && $segs[0] === 'en') {
            $lang = 'en';
            array_shift($segs);
        }

        $canon = '/' . ($lang === 'en' ? 'en/' : '') . ($segs ? implode('/', $segs) . '/' : '');
        $canon = $canon === '/en/' || $canon === '/' ? $canon : $canon;
        $needsSlash = $clean !== $canon && rtrim($clean, '/') . '/' === $canon;

        if (!$segs) {
            if ($needsSlash) {
                self::redirect(url($canon));
                return;
            }
            self::page('home:' . $lang, $lang, static fn() => self::home($lang));
            return;
        }
        if ($segs[0] === 'projects') {
            if (count($segs) === 1) {
                self::redirect(url(path_home($lang)) . '#projects');
                return;
            }
            if (count($segs) === 2 && ($raw = Content::project($segs[1])) !== null) {
                if ($needsSlash) {
                    self::redirect(url($canon));
                    return;
                }
                self::page('project:' . $lang . ':' . $segs[1], $lang, static fn() => self::project($raw, $lang));
                return;
            }
            if (count($segs) === 2 && ($to = Content::redirectFor('projects/' . $segs[1])) !== null) {
                self::redirect(url($to === '/' ? path_home($lang) . '#projects' : ($lang === 'en' ? '/en' : '') . $to));
                return;
            }
            self::notFound($lang);
            return;
        }
        if (count($segs) === 1 && ($raw = Content::page($segs[0])) !== null) {
            if ($needsSlash) {
                self::redirect(url($canon));
                return;
            }
            self::page('page:' . $lang . ':' . $segs[0], $lang, static fn() => self::landing($raw, $lang));
            return;
        }
        // a deleted or renamed page may have a redirect set in the admin
        if (count($segs) === 1) {
            $to = Content::redirectFor($segs[0]);
            if ($to !== null) {
                self::redirect(url(($to === '/' ? path_home($lang) : ($lang === 'en' ? '/en' : '') . $to)));
                return;
            }
        }
        self::notFound($lang);
    }

    // ---- page builders -------------------------------------------------------------------------

    private static function home(string $lang): string
    {
        return Home::render($lang);
    }

    private static function landing(array $raw, string $lang): string
    {
        $site = Content::site();
        $dict = Content::ui($lang);
        $pg = Content::pageLang($raw, $lang);
        $id = $raw['id'];
        $head = Seo::head([
            'lang' => $lang, 'title' => $pg['seo']['title'], 'description' => $pg['seo']['description'],
            'card' => "page-$id-$lang", 'cardAlt' => $pg['seo']['shareAlt'] ?? '', 'noindex' => !empty($pg['seo']['noindex']),
            'pathFor' => static fn($l) => path_page($l, $id),
        ]);
        $body = View::render('landing', ['lang' => $lang, 'dict' => $dict, 'site' => $site, 'pg' => $pg, 't' => $dict['pagesUi']]);
        return View::document($lang, $head, $body, [['src' => 'js/site.js']]);
    }

    private static function project(array $raw, string $lang): string
    {
        $site = Content::site();
        $dict = Content::ui($lang);
        $p = Content::projectLang($raw, $lang);
        $slug = $raw['slug'];
        $head = Seo::head([
            'lang' => $lang, 'title' => $p['seo']['title'], 'description' => $p['seo']['description'],
            'card' => "project-$slug-$lang", 'cardAlt' => $p['seo']['image']['alt'] ?? '', 'noindex' => !empty($p['seo']['noindex']),
            'pathFor' => static fn($l) => path_project($l, $slug),
        ]);
        $body = View::render('project', ['lang' => $lang, 'dict' => $dict, 'site' => $site, 'p' => $p]);
        $scripts = [['src' => 'js/site.js']];
        $hasModel = false;
        foreach ($p['sections'] ?? [] as $s) {
            $hasModel = $hasModel || (($s['type'] ?? '') === 'model3d');
        }
        $map = '';
        if ($hasModel) {
            $map = Home::importMap();
            $scripts[] = ['src' => 'js/project3d.js', 'module' => true];
        }
        return View::document($lang, $head, $body, $scripts, $map);
    }

    // ---- 404 / responses -----------------------------------------------------------------------

    public static function notFound(string $lang): void
    {
        $site = Content::site();
        $dict = Content::ui($lang);
        $nf = $dict['notFound'] ?? ['title' => 'Not found', 'eyebrow' => '404', 'heading' => 'Not found', 'text' => '', 'home' => 'Home'];
        $head = Seo::head(['lang' => $lang, 'title' => $nf['title'], 'description' => $nf['text'], 'noindex' => true]);
        $body = View::render('notfound', ['lang' => $lang, 'dict' => $dict, 'site' => $site, 'nf' => $nf]);
        http_response_code(404);
        header('Content-Type: text/html; charset=utf-8');
        header('X-Robots-Tag: noindex, follow');
        header('Cache-Control: no-cache');
        $doc = View::document($lang, $head, $body, [['src' => 'js/site.js']]);
        Security::csp($doc);
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
            echo $doc;
        }
    }

    public static function redirect(string $to, int $code = 301): void
    {
        http_response_code($code);
        header('Location: ' . $to);
        header('Cache-Control: no-cache');
    }

    /** Cached HTML page with ETag. */
    private static function page(string $key, string $lang, callable $build): void
    {
        self::respond($build, 'text/html; charset=utf-8', $key);
    }

    private static function respond(callable $build, string $type, string $key): void
    {
        $body = Cache::get($key);
        if ($body === null) {
            $body = (string) $build();
            Cache::put($key, $body);
        }
        $etag = '"' . substr(md5($body), 0, 16) . '"';
        header('Content-Type: ' . $type);
        header('Cache-Control: no-cache');
        header('ETag: ' . $etag);
        if (strpos($type, 'text/html') === 0) {
            Security::csp($body);
        }
        if (Content::flag('noindex')) {
            header('X-Robots-Tag: noindex, nofollow');
        }
        if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
            http_response_code(304);
            return;
        }
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
            echo $body;
        }
    }

    private static function logError(Throwable $t): void
    {
        $dir = Config::dataDir() . '/logs';
        @mkdir($dir, 0750, true);
        if (is_file($dir . '/error.log') && filesize($dir . '/error.log') > 524288) {
            @rename($dir . '/error.log', $dir . '/error.log.1'); // never grows without limit
        }
        @file_put_contents($dir . '/error.log', gmdate('c') . ' ' . get_class($t) . ': ' . $t->getMessage() . ' @ ' . $t->getFile() . ':' . $t->getLine() . "\n", FILE_APPEND);
    }
}
