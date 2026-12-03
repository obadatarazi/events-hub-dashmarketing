<?php
declare(strict_types=1);

/** Typed access to the content files (site, ui, pages, projects). */
final class Content
{
    public const LANGS = ['ar', 'en'];

    public static function site(): array
    {
        return Store::read('site.json', []);
    }

    public static function ui(string $lang): array
    {
        $ui = Store::read('ui.json', []);
        return $ui[$lang] ?? [];
    }

    /** Site identity: logo, icon, colour, search-tool codes. Missing parts fall back to the built-in defaults. */
    public static function identity(): array
    {
        $d = ['logo' => null, 'favicon' => null, 'theme_color' => '#000000', 'verify' => ['google' => '', 'bing' => ''], 'ga4' => ''];
        $i = self::site()['identity'] ?? [];
        return array_replace_recursive($d, is_array($i) ? $i : []);
    }

    /** Optional flags in data/config.json, e.g. {"noindex": true} for a test copy. */
    public static function flag(string $name): bool
    {
        static $cfg = null;
        if ($cfg === null) {
            $f = Config::dataDir() . '/config.json';
            $cfg = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
        }
        return !empty($cfg[$name]);
    }

    /** Where a deleted page's or project's old URL should go (site-relative path like "/" or "/services/"), or null. Key: "slug" or "projects/slug". */
    public static function redirectFor(string $slug): ?string
    {
        $to = self::site()['redirects'][$slug] ?? null;
        return is_string($to) && preg_match('#^/[a-z0-9/-]*$#', $to) ? $to : null;
    }

    // ---- pages ----------------------------------------------------------------------------------

    /** @return array<string,array> id => raw page file, ordered; unpublished pages only when $all */
    public static function pages(bool $all = false): array
    {
        $out = [];
        foreach (Store::ids('pages') as $id) {
            $p = Store::read("pages/$id.json");
            if (is_array($p) && ($all || ($p['published'] ?? true))) {
                $out[$id] = $p;
            }
        }
        uasort($out, static fn($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0));
        return $out;
    }

    public static function page(string $id, bool $all = false): ?array
    {
        if (!preg_match('/^[a-z0-9][a-z0-9-]{0,80}$/', $id)) {
            return null;
        }
        $p = Store::read("pages/$id.json");
        if (!is_array($p) || (!$all && !($p['published'] ?? true))) {
            return null;
        }
        return $p;
    }

    /** One language of a page, with its id. */
    public static function pageLang(array $page, string $lang): array
    {
        $p = $page[$lang] ?? [];
        $p['id'] = $page['id'];
        $p['schema_service'] = $page['schema_service'] ?? '';
        return $p;
    }

    public static function pageTitle(array $page, string $lang): string
    {
        return (string) ($page['nav_title'][$lang] ?? $page[$lang]['seo']['breadcrumbName'] ?? $page['id']);
    }

    // ---- projects -------------------------------------------------------------------------------

    /** @return array<string,array> slug => raw project file, in rail order */
    public static function projects(bool $all = false): array
    {
        $out = [];
        foreach (Store::ids('projects') as $slug) {
            $p = Store::read("projects/$slug.json");
            if (is_array($p) && ($all || ($p['published'] ?? true))) {
                $out[$slug] = $p;
            }
        }
        uasort($out, static fn($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0));
        return $out;
    }

    public static function project(string $slug, bool $all = false): ?array
    {
        if (!preg_match('/^[a-z0-9][a-z0-9-]{0,80}$/', $slug)) {
            return null;
        }
        $p = Store::read("projects/$slug.json");
        if (!is_array($p) || (!$all && !($p['published'] ?? true))) {
            return null;
        }
        return $p;
    }

    /** One language of a project, with slug, lang and the "more" list resolved against what exists. */
    public static function projectLang(array $raw, string $lang): array
    {
        $p = $raw[$lang] ?? [];
        $p['slug'] = $raw['slug'];
        $p['lang'] = $lang;
        $p['status'] = $raw['status'] ?? 'accomplished';
        $all = self::projects();
        $more = [];
        foreach (($p['more'] ?? []) as $m) {
            if (isset($all[$m['slug'] ?? '']) && $m['slug'] !== $raw['slug']) {
                $more[] = $m;
            }
        }
        if (!$more) {
            $slugs = array_keys($all);
            $at = array_search($raw['slug'], $slugs, true);
            $at = $at === false ? -1 : $at;
            for ($i = 1; $i <= count($slugs) && count($more) < 4; $i++) {
                $s = $slugs[($at + $i) % count($slugs)];
                if ($s !== $raw['slug']) {
                    $more[] = ['slug' => $s, 'title' => (string) ($all[$s][$lang]['seo']['breadcrumbName'] ?? $s)];
                }
            }
        }
        $p['more'] = $more;
        return $p;
    }

    /** ISO date a content file was last changed (used for sitemap lastmod and schema dateModified). */
    public static function modified(string $rel): string
    {
        $f = Config::dataDir() . '/' . $rel;
        return date('Y-m-d', is_file($f) ? (int) filemtime($f) : time());
    }
}
