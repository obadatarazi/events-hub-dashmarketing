<?php
declare(strict_types=1);

/** <head> meta, Open Graph, Twitter and hreflang (port of web/src/lib/seo.ts). */
final class Seo
{
    private const FONTS = [
        'en' => 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Roboto:wght@400;500&family=Vujahday+Script&display=swap',
        'ar' => 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Poppins:wght@400;500;600;700;800;900&family=Roboto:wght@400;500&display=swap',
    ];

    /**
     * @param array{lang:string,title:string,description:string,ogTitle?:string,card?:string,cardAlt?:string,
     *              pathFor?:callable,canonical?:string,noindex?:bool} $m
     */
    public static function head(array $m): string
    {
        $lang = $m['lang'];
        $site = Content::site();
        $ui = Content::ui($lang);
        $name = (string) $site['brand']['name'];
        $siteName = $lang === 'ar' ? (string) $site['brand']['name_ar'] : $name;
        $noindex = !empty($m['noindex']) || Content::flag('noindex') || Site::$preview;
        $h = [];
        $h[] = '<meta charset="utf-8">';
        $h[] = '<meta name="viewport" content="width=device-width, initial-scale=1">';
        $h[] = '<link rel="preconnect" href="https://fonts.googleapis.com">';
        $h[] = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="">';
        $h[] = '<link rel="stylesheet" href="' . e(asset('css/site.css', true)) . '">';
        if ($lang === 'ar') {
            $h[] = '<link rel="stylesheet" href="' . e(asset('css/rtl.css', true)) . '">';
        }
        $h[] = '<link rel="stylesheet" href="' . e(self::FONTS[$lang]) . '">';
        $idn = Content::identity();
        $h[] = '<meta name="theme-color" content="' . e($idn['theme_color']) . '">';
        foreach (['google' => 'google-site-verification', 'bing' => 'msvalidate.01'] as $k => $metaName) {
            if ($idn['verify'][$k] !== '') {
                $h[] = '<meta name="' . $metaName . '" content="' . e($idn['verify'][$k]) . '">';
            }
        }
        $h[] = '<title>' . e($m['title']) . '</title>';
        $h[] = '<meta name="description" content="' . e($m['description']) . '">';
        $h[] = '<meta name="application-name" content="' . e($name) . '">';
        $h[] = '<link rel="author" href="' . e(abs_url(path_home($lang))) . '">';
        $h[] = '<meta name="author" content="' . e($name) . '">';
        $h[] = '<link rel="manifest" href="' . e(url('/manifest.webmanifest')) . '">';
        $h[] = '<meta name="creator" content="' . e($name) . '">';
        $h[] = '<meta name="publisher" content="' . e($name) . '">';
        if ($noindex) {
            $h[] = '<meta name="robots" content="noindex, follow">';
        } else {
            $h[] = '<meta name="robots" content="index, follow">';
            $h[] = '<meta name="googlebot" content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1">';
        }
        if (isset($m['pathFor'])) {
            $pf = $m['pathFor'];
            $canon = abs_url($pf($lang));
            $h[] = '<link rel="canonical" href="' . e($canon) . '">';
            $h[] = '<link rel="alternate" hreflang="en" href="' . e(abs_url($pf('en'))) . '">';
            $h[] = '<link rel="alternate" hreflang="ar" href="' . e(abs_url($pf('ar'))) . '">';
            $h[] = '<link rel="alternate" hreflang="x-default" href="' . e(abs_url($pf('ar'))) . '">';
        } elseif (isset($m['canonical'])) {
            $canon = (string) $m['canonical'];
            $h[] = '<link rel="canonical" href="' . e($canon) . '">';
        } else {
            $canon = '';
        }
        if (!empty($m['card'])) {
            $ogTitle = $m['ogTitle'] ?? $m['title'];
            $card = abs_asset('og/' . $m['card'] . '.jpg');
            $sq = $site['assets']['logo_square'];
            $alt = (string) ($m['cardAlt'] ?? $name);
            $h[] = '<meta property="og:title" content="' . e($ogTitle) . '">';
            $h[] = '<meta property="og:description" content="' . e($m['description']) . '">';
            $h[] = '<meta property="og:url" content="' . e($canon) . '">';
            $h[] = '<meta property="og:site_name" content="' . e($siteName) . '">';
            $h[] = '<meta property="og:locale" content="' . e($ui['locale'] ?? '') . '">';
            $h[] = '<meta property="og:image" content="' . e($card) . '">';
            $h[] = '<meta property="og:image:type" content="image/jpeg">';
            $h[] = '<meta property="og:image:width" content="' . (int) $site['assets']['og_width'] . '">';
            $h[] = '<meta property="og:image:height" content="' . (int) $site['assets']['og_height'] . '">';
            $h[] = '<meta property="og:image:alt" content="' . e($alt) . '">';
            $h[] = '<meta property="og:image" content="' . e(abs_asset($sq['src'])) . '">';
            $h[] = '<meta property="og:image:type" content="image/png">';
            $h[] = '<meta property="og:image:width" content="' . (int) $sq['width'] . '">';
            $h[] = '<meta property="og:image:height" content="' . (int) $sq['height'] . '">';
            $h[] = '<meta property="og:image:alt" content="' . e($name . ' logo') . '">';
            $h[] = '<meta property="og:locale:alternate" content="' . e($ui['altLocale'] ?? '') . '">';
            $h[] = '<meta property="og:type" content="website">';
            $h[] = '<meta name="twitter:card" content="summary_large_image">';
            $h[] = '<meta name="twitter:title" content="' . e($ogTitle) . '">';
            $h[] = '<meta name="twitter:description" content="' . e($m['description']) . '">';
            $h[] = '<meta name="twitter:image" content="' . e($card) . '">';
            $h[] = '<meta name="twitter:image:alt" content="' . e($alt) . '">';
        }
        $fv = $idn['favicon'];
        if (is_array($fv) && !empty($fv['base'])) {
            $b = $fv['base'];
            $h[] = '<link rel="icon" href="' . e(asset($b . '.ico')) . '" sizes="any">';
            $h[] = '<link rel="icon" href="' . e(asset($b . '-32.png')) . '" type="image/png" sizes="32x32">';
            $h[] = '<link rel="icon" href="' . e(asset($b . '-192.png')) . '" type="image/png" sizes="192x192">';
            $h[] = '<link rel="apple-touch-icon" href="' . e(asset($b . '-180.png')) . '">';
        } else {
            $h[] = '<link rel="icon" href="' . e(asset('favicon.ico')) . '" sizes="any">';
            $h[] = '<link rel="icon" href="' . e(asset('favicon-32.png')) . '" type="image/png" sizes="32x32">';
            $h[] = '<link rel="icon" href="' . e(asset('icon-192.png')) . '" type="image/png" sizes="192x192">';
            $h[] = '<link rel="apple-touch-icon" href="' . e(asset('apple-touch-icon.png')) . '">';
        }
        if (preg_match('/^G-[A-Z0-9]{6,12}$/', $idn['ga4']) && !$noindex) {
            $h[] = '<script async src="https://www.googletagmanager.com/gtag/js?id=' . e($idn['ga4']) . '"></script>';
            $h[] = '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","' . e($idn['ga4']) . '");</script>';
        }
        return implode("\n", $h);
    }
}
