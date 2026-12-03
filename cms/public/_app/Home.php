<?php
declare(strict_types=1);

/** Home page (P2). */
final class Home
{
    /** Import map so the 3D modules can `import "three"` from the vendored copy (no CDN). */
    public static function importMap(): string
    {
        $map = [
            'imports' => [
                'three' => asset('vendor/three.module.min.js', true),
                'three/addons/' => asset('vendor/three-addons/'),
            ],
        ];
        return '<script type="importmap">' . json_encode($map, JSON_UNESCAPED_SLASHES) . '</script>';
    }

    public static function render(string $lang): string
    {
        $site = Content::site();
        $dict = Content::ui($lang);
        $projectsRaw = Content::projects();
        $projects = [];
        foreach ($projectsRaw as $raw) {
            $projects[] = Content::projectLang($raw, $lang);
        }
        $c = $dict['config'];
        $jsData = [
            'lang' => $lang,
            'waUrl' => 'https://wa.me/' . $site['contact']['whatsapp_number'],
            'hotspots' => $dict['hero']['hotspots'],
            'config' => ['summary' => $c['summary'], 'modules' => $c['modules']],
            'quote' => ['wa' => $dict['quote']['wa'], 'sizeGroups' => $dict['quote']['form']['sizeGroups']],
        ];
        $head = Seo::head([
            'lang' => $lang, 'title' => $dict['meta']['title'], 'description' => $dict['meta']['description'], 'ogTitle' => $dict['meta']['ogTitle'],
            'card' => "home-$lang",
            'cardAlt' => $lang === 'ar'
                ? 'شعار EVENTS HUB فوق تصوّر جناح هوية EVENTS HUB بالأسود والإضاءة الليمونية'
                : 'EVENTS HUB logo over the EVENTS HUB brand exhibition booth concept, black with lime lighting',
            'pathFor' => 'path_home',
        ]);
        $body = View::render('home', compact('lang', 'dict', 'site', 'projects', 'projectsRaw', 'jsData'));
        return View::document($lang, $head, $body, [['src' => 'js/site.js'], ['src' => 'js/home.js', 'module' => true]], self::importMap());
    }
}
