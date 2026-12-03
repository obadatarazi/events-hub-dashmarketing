<?php
declare(strict_types=1);

/** JSON-LD graph (port of web/src/lib/schema.ts). All facts come from site.json, so editing the site details updates the schema. */
final class Schema
{
    private static function orgId(): string
    {
        return abs_url('/#organization');
    }

    private static function siteId(): string
    {
        return abs_url('/#website');
    }

    private static function place(string $locality, string $country): array
    {
        return ['@type' => 'Place', 'address' => ['@type' => 'PostalAddress', 'addressLocality' => $locality, 'addressCountry' => $country]];
    }

    public static function organization(): array
    {
        $s = Content::site();
        $sc = $s['schema'];
        $c = $s['contact'];
        $name = (string) $s['brand']['name'];
        $areas = $sc['areas_served'] ?? [];
        $lang = ['ar', 'en'];
        $node = [
            '@type' => ['Organization', 'ProfessionalService'],
            '@id' => self::orgId(),
            'name' => $name,
            'alternateName' => $sc['alternate_names'] ?? [],
            'url' => abs_url('/'),
            'logo' => [
                '@type' => 'ImageObject', '@id' => abs_url('/#logo'), 'url' => abs_asset($s['assets']['logo_wide']['src']),
                'width' => $s['assets']['logo_wide']['width'], 'height' => $s['assets']['logo_wide']['height'], 'caption' => $name,
            ],
            'image' => abs_asset('og/home-en.jpg'),
            'description' => $sc['description'] ?? '',
            'slogan' => $sc['slogan'] ?? '',
            'telephone' => $c['phone']['label'],
            'email' => $c['email'],
            'address' => ['@type' => 'PostalAddress', 'addressLocality' => $sc['address']['locality'] ?? '', 'addressCountry' => $sc['address']['country'] ?? ''],
            'location' => array_map(static fn($l) => self::place($l['locality'], $l['country']), $sc['locations'] ?? []),
            'areaServed' => array_map(static fn($n) => ['@type' => 'Country', 'name' => $n], $areas),
            'knowsLanguage' => $lang,
            'knowsAbout' => $sc['knows_about'] ?? [],
            'contactPoint' => [[
                '@type' => 'ContactPoint', 'contactType' => 'sales', 'telephone' => $c['phone']['label'], 'email' => $c['email'],
                'availableLanguage' => ['Arabic', 'English'], 'areaServed' => $areas,
            ]],
            'parentOrganization' => ['@type' => 'Organization', '@id' => $sc['parent']['id'], 'name' => $sc['parent']['name'], 'url' => $sc['parent']['url']],
            'sameAs' => array_values($s['social']),
            'hasOfferCatalog' => [
                '@type' => 'OfferCatalog',
                'name' => $sc['catalog_name'] ?? '',
                'itemListElement' => array_map(static fn($n) => ['@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $n]], $sc['services'] ?? []),
            ],
        ];
        return $node;
    }

    public static function website(): array
    {
        $s = Content::site();
        return [
            '@type' => 'WebSite', '@id' => self::siteId(), 'name' => $s['brand']['name'], 'alternateName' => $s['brand']['name_ar'],
            'url' => abs_url('/'), 'inLanguage' => ['ar', 'en'], 'publisher' => ['@id' => self::orgId()],
        ];
    }

    private static function breadcrumb(string $lang, string $url, array $trail): array
    {
        $items = [];
        foreach (array_values($trail) as $i => $t) {
            $items[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $t['name'], 'item' => $t['url']];
        }
        return ['@type' => 'BreadcrumbList', '@id' => $url . '#breadcrumb', 'itemListElement' => $items, 'inLanguage' => $lang];
    }

    public static function faq(string $url, string $lang, array $items): array
    {
        return [
            '@type' => 'FAQPage', '@id' => $url . '#faq', 'inLanguage' => $lang,
            'mainEntity' => array_map(static fn($f) => ['@type' => 'Question', 'name' => $f['q'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a']]], array_values($items)),
        ];
    }

    private static function graph(array ...$nodes): array
    {
        return ['@context' => 'https://schema.org', '@graph' => array_merge([self::organization(), self::website()], $nodes)];
    }

    public static function home(string $lang, array $projects): array
    {
        $url = abs_url(path_home($lang));
        $d = Content::ui($lang);
        $items = [];
        $i = 0;
        foreach ($projects as $slug => $raw) {
            $items[] = ['@type' => 'ListItem', 'position' => ++$i, 'url' => abs_url(path_project($lang, $slug)), 'name' => $raw[$lang]['seo']['breadcrumbName'] ?? $slug];
        }
        $nodes = [
            [
                '@type' => 'WebPage', '@id' => $url . '#webpage', 'url' => $url, 'name' => $d['meta']['title'], 'description' => $d['meta']['description'],
                'inLanguage' => $lang, 'isPartOf' => ['@id' => self::siteId()], 'about' => ['@id' => self::orgId()],
                'primaryImageOfPage' => ['@type' => 'ImageObject', 'url' => abs_asset("og/home-$lang.jpg"), 'width' => 1200, 'height' => 630],
                'dateModified' => Content::modified('ui.json'),
            ],
            [
                '@type' => 'ItemList', '@id' => $url . '#projects',
                'name' => $lang === 'ar' ? 'أعمال EVENTS HUB في أجنحة المعارض' : 'EVENTS HUB exhibition stand projects',
                'itemListElement' => $items,
            ],
        ];
        $nodes[] = self::faq($url, $lang, $d['info']['faq'] ?? []);
        return self::graph(...$nodes);
    }

    public static function project(array $project): array
    {
        $lang = $project['lang'];
        $slug = $project['slug'];
        $d = Content::ui($lang);
        $url = abs_url(path_project($lang, $slug));
        $proposed = ($project['status'] ?? '') === 'proposed';
        $card = "project-$slug-$lang";
        $projectsLabel = $lang === 'ar' ? ($d['header']['nav']['projects'] ?? 'Projects') : 'Projects';
        return self::graph(
            [
                '@type' => 'WebPage', '@id' => $url . '#webpage', 'url' => $url, 'name' => $project['seo']['title'], 'description' => $project['seo']['description'],
                'inLanguage' => $lang, 'isPartOf' => ['@id' => self::siteId()], 'breadcrumb' => ['@id' => $url . '#breadcrumb'],
                'primaryImageOfPage' => ['@id' => $url . '#image'], 'dateModified' => Content::modified("projects/$slug.json"),
            ],
            [
                '@type' => 'CreativeWork', '@id' => $url . '#project', 'name' => $project['seo']['breadcrumbName'], 'description' => $project['seo']['description'],
                'url' => $url, 'inLanguage' => $lang, 'creator' => ['@id' => self::orgId()], 'publisher' => ['@id' => self::orgId()],
                'about' => $lang === 'ar' ? 'تصميم أجنحة المعارض' : 'Exhibition stand design',
                'image' => ['@type' => 'ImageObject', '@id' => $url . '#image', 'url' => abs_asset("og/$card.jpg"), 'width' => 1200, 'height' => 630, 'caption' => $project['seo']['image']['alt'] ?? ''],
                'creativeWorkStatus' => $proposed ? 'Proposed design' : 'Completed',
                'dateModified' => Content::modified("projects/$slug.json"),
            ],
            self::breadcrumb($lang, $url, [
                ['name' => 'EVENTS HUB', 'url' => abs_url(path_home($lang))],
                ['name' => $projectsLabel, 'url' => abs_url(path_home($lang) . '#projects')],
                ['name' => $project['seo']['breadcrumbName'], 'url' => $url],
            ])
        );
    }

    public static function page(string $lang, array $page, string $crumbHome): array
    {
        $s = Content::site();
        $areas = $s['schema']['areas_served'] ?? [];
        $id = $page['id'];
        $url = abs_url(path_page($lang, $id));
        $nodes = [
            [
                '@type' => 'WebPage', '@id' => $url . '#webpage', 'url' => $url, 'name' => $page['seo']['title'], 'description' => $page['seo']['description'],
                'inLanguage' => $lang, 'isPartOf' => ['@id' => self::siteId()], 'about' => ['@id' => self::orgId()], 'breadcrumb' => ['@id' => $url . '#breadcrumb'],
                'primaryImageOfPage' => ['@type' => 'ImageObject', 'url' => abs_asset("og/page-$id-$lang.jpg"), 'width' => 1200, 'height' => 630],
                'dateModified' => Content::modified("pages/$id.json"),
            ],
            self::breadcrumb($lang, $url, [
                ['name' => $crumbHome, 'url' => abs_url(path_home($lang))],
                ['name' => $page['seo']['breadcrumbName'], 'url' => $url],
            ]),
        ];
        if (!empty($page['schema_service'])) {
            $nodes[] = [
                '@type' => 'Service', '@id' => $url . '#service', 'name' => $page['seo']['breadcrumbName'], 'serviceType' => 'Exhibition stand design and build',
                'provider' => ['@id' => self::orgId()],
                'areaServed' => array_map(static fn($n) => ['@type' => 'Country', 'name' => $n], $page['schema_service'] === 'syria' ? ['Syria'] : $areas),
                'inLanguage' => $lang, 'url' => $url,
            ];
        }
        $faqs = [];
        foreach ($page['blocks'] ?? [] as $b) {
            if (($b['type'] ?? '') === 'faq') {
                foreach ($b['items'] as $f) {
                    $faqs[] = $f;
                }
            }
        }
        if ($faqs) {
            $nodes[] = self::faq($url, $lang, $faqs);
        }
        return self::graph(...$nodes);
    }
}
