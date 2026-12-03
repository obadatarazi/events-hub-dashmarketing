<?php
declare(strict_types=1);

/** Machine-readable files, generated from the content: sitemap.xml, robots.txt, llms.txt, llms-full.txt, manifest.webmanifest. */
final class Generators
{
    private const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider'];

    private static function x(string $s): string
    {
        return htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }

    public static function sitemap(): string
    {
        $out = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:xhtml=\"http://www.w3.org/1999/xhtml\">\n";
        $pair = static function (callable $pathFor, float $priority, string $freq, string $mod) use (&$out): void {
            foreach (['ar', 'en'] as $l) {
                $out .= "<url>\n<loc>" . self::x(abs_url($pathFor($l))) . "</loc>\n";
                foreach (['ar', 'en'] as $a) {
                    $out .= '<xhtml:link rel="alternate" hreflang="' . $a . '" href="' . self::x(abs_url($pathFor($a))) . "\" />\n";
                }
                $out .= '<xhtml:link rel="alternate" hreflang="x-default" href="' . self::x(abs_url($pathFor('ar'))) . "\" />\n";
                $pr = $l === 'ar' ? $priority : max($priority - 0.1, 0.1);
                $out .= "<lastmod>$mod</lastmod>\n<changefreq>$freq</changefreq>\n<priority>" . rtrim(rtrim(number_format($pr, 1), '0'), '.') . "</priority>\n</url>\n";
            }
        };
        $pair('path_home', 1.0, 'weekly', max(Content::modified('ui.json'), Content::modified('site.json')));
        foreach (Content::pages() as $id => $pg) {
            if (!empty($pg['en']['seo']['noindex'])) {
                continue;
            }
            $pair(static fn($l) => path_page($l, $id), 0.9, 'monthly', Content::modified("pages/$id.json"));
        }
        foreach (Content::projects() as $slug => $pj) {
            if (!empty($pj['en']['seo']['noindex'])) {
                continue;
            }
            $pair(static fn($l) => path_project($l, $slug), 0.7, 'monthly', Content::modified("projects/$slug.json"));
        }
        return $out . "</urlset>\n";
    }

    public static function robots(): string
    {
        $o = "User-Agent: *\nAllow: /\nDisallow: " . Config::basePath() . "/admin/\n\n";
        foreach (self::AI_BOTS as $b) {
            $o .= "User-Agent: $b\n";
        }
        return $o . "Allow: /\n\nSitemap: " . abs_url('/sitemap.xml') . "\n";
    }

    private static function site(): string
    {
        return rtrim((string) Content::site()['origin'], '/') . Config::basePath();
    }

    public static function llms(): string
    {
        $s = Content::site();
        $site = self::site();
        $en = Content::ui('en');
        $o = '# ' . $s['brand']['name'] . "\n\n" . str_replace('{{site}}', $site, (string) ($s['llms']['intro'] ?? '')) . "\n\n";
        $o .= "## Key pages (English)\n- [Home]($site/en/): " . ($en['meta']['description'] ?? '') . "\n";
        foreach (Content::pages() as $id => $p) {
            $o .= '- [' . Content::pageTitle($p, 'en') . "]($site" . path_page('en', $id) . '): ' . ($p['en']['seo']['description'] ?? '') . "\n";
        }
        $o .= "\n## Key pages (Arabic)\n- [الرئيسية]($site/)\n";
        foreach (Content::pages() as $id => $p) {
            $o .= '- [' . Content::pageTitle($p, 'ar') . "]($site" . path_page('ar', $id) . ")\n";
        }
        $o .= "\n## Projects (each page has photos and details)\n";
        foreach (Content::projects() as $slug => $p) {
            $status = ($p['status'] ?? '') === 'proposed' ? ' (proposed design, not a built stand)' : '';
            $o .= '- [' . strip_tags((string) ($p['en']['seo']['breadcrumbName'] ?? $slug)) . "]($site" . path_project('en', $slug) . ")$status\n";
        }
        $c = $s['contact'];
        $o .= "\n## Contact\n- WhatsApp and phone: " . $c['phone']['label'] . "\n- Email: " . $c['email'] . "\n";
        foreach ($c['phones_extra'] ?? [] as $x) {
            $o .= '- ' . $x['label'] . "\n";
        }
        $o .= "\n## Machine-readable\n- Sitemap: $site/sitemap.xml\n- Full context for AI systems: $site/llms-full.txt\n";
        return $o;
    }

    public static function llmsFull(): string
    {
        return str_replace('{{site}}', self::site(), (string) (Content::site()['llms']['full'] ?? '')) . "\n";
    }

    public static function manifest(): string
    {
        $s = Content::site();
        $b = Config::basePath();
        $idn = Content::identity();
        $fb = is_array($idn['favicon']) ? ($idn['favicon']['base'] ?? '') : '';
        $icons = $fb !== ''
            ? [['src' => $b . '/assets/' . $fb . '-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'], ['src' => $b . '/assets/' . $fb . '-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'], ['src' => $b . '/assets/' . $fb . '-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable']]
            : [['src' => $b . '/assets/icon-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'], ['src' => $b . '/assets/og/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'], ['src' => $b . '/assets/og/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable']];
        $m = [
            'name' => $s['brand']['name'],
            'short_name' => $s['brand']['short'],
            'description' => 'Exhibition stand design and build for Syrian and international shows.',
            'start_url' => $b . '/',
            'scope' => $b . '/',
            'display' => 'standalone',
            'background_color' => '#000000',
            'theme_color' => $idn['theme_color'],
            'lang' => 'ar',
            'dir' => 'rtl',
            'icons' => $icons,
        ];
        return json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) . "\n";
    }
}
