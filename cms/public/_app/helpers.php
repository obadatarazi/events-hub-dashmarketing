<?php
declare(strict_types=1);

/* Small global helpers used by the templates. Ports of web/src/components/{Rich,Bidi,Split}.tsx and lib/paths.ts. */

/** HTML-escape plain text. */
function e($s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Trusted content copy that may contain inline tags (<bdi>, <b>, <a>, <br>, <span class="script">). The admin sanitiser keeps it that way. */
function rich($html): string
{
    $html = (string) $html;
    return (strpos($html, '<') !== false || strpos($html, '&') !== false) ? $html : e($html);
}

/** Latin runs (brand and show names) inside Arabic copy get their own <bdi> so mixed text keeps its reading order. */
function isolate_latin(string $html): string
{
    $parts = preg_split('/(<[^>]+>)/', $html, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [$html];
    foreach ($parts as $i => $part) {
        if ($part === '' || $part[0] === '<') {
            continue;
        }
        $part = preg_replace_callback(
            '/&#?\w+;|[A-Za-z][A-Za-z0-9&.\-]*(?: [A-Za-z0-9&.\-]+)*/',
            static fn(array $m): string => $m[0][0] === '&' ? $m[0] : '<bdi>' . $m[0] . '</bdi>',
            $part
        );
        $parts[$i] = str_replace('+963 983 639 859', '<bdi dir="ltr">+963 983 639 859</bdi>', (string) $part);
    }
    return implode('', $parts);
}

/** Rich text, with Latin isolation in Arabic. */
function bidi(string $lang, $html): string
{
    $html = (string) $html;
    return rich($lang === 'ar' ? isolate_latin($html) : $html);
}

/** Headline markup with masked word spans for the GSAP reveals. Text between tags is split on spaces. */
function split_html(string $tag, $html, array $attrs = [], bool $words = false): string
{
    $html = (string) $html;
    $parts = preg_split('/(<[^>]+>)/', $html, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [$html];
    $out = '';
    foreach ($parts as $part) {
        if ($part === '') {
            continue;
        }
        if ($part[0] === '<') {
            $out .= $part;
            continue;
        }
        foreach (preg_split('/(\s+)/', $part, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [] as $w) {
            if ($w === '') {
                continue;
            }
            $out .= preg_match('/^\s+$/', $w)
                ? ' '
                : '<span class="split-line" style="display:inline-block"><span class="split-inner">' . $w . '</span></span>';
        }
    }
    $a = '';
    foreach ($attrs as $k => $v) {
        $a .= ' ' . $k . '="' . e($v) . '"';
    }
    return '<' . $tag . $a . ' data-split="' . ($words ? 'words' : '') . '">' . $out . '</' . $tag . '>';
}

/** Strip tags and decode the entities the content uses (for aria labels and the lightbox caption). */
function plain($html): string
{
    return trim(str_replace('&amp;', '&', preg_replace('/<[^>]+>/', '', (string) $html) ?? ''));
}

// ---- paths (no base path) -------------------------------------------------------------------

function path_home(string $lang): string
{
    return $lang === 'en' ? '/en/' : '/';
}

function path_project(string $lang, string $slug): string
{
    return ($lang === 'en' ? '/en' : '') . '/projects/' . $slug . '/';
}

function path_page(string $lang, string $id): string
{
    return ($lang === 'en' ? '/en' : '') . '/' . $id . '/';
}

/** Site-relative path to a URL path on this server, e.g. /events/en/services/. */
function url(string $path): string
{
    return Config::basePath() . $path;
}

/** URL of a file in assets/. A ?v= stamp from the file's mtime busts caches for css/js. */
function asset(string $rel, bool $stamp = false): string
{
    $u = Config::basePath() . '/assets/' . $rel;
    if ($stamp) {
        $f = PUBLIC_DIR . '/assets/' . $rel;
        if (is_file($f)) {
            $u .= '?v=' . filemtime($f);
        }
    }
    return $u;
}

/** Absolute public URL (canonical, hreflang, Open Graph). */
function abs_url(string $path): string
{
    return rtrim((string) Content::site()['origin'], '/') . Config::basePath() . $path;
}

function abs_asset(string $rel): string
{
    return rtrim((string) Content::site()['origin'], '/') . Config::basePath() . '/assets/' . $rel;
}

/** JSON for a <script type="application/ld+json">: "<" is escaped so content can never close the tag. */
function json_ld($data): string
{
    $j = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    return str_replace(['<', '>', '&', "\u{2028}", "\u{2029}"], ['\\u003c', '\\u003e', '\\u0026', '\\u2028', '\\u2029'], $j);
}

/** Like JavaScript's encodeURIComponent (keeps ! ~ * ' ( ) unescaped). */
function uri_component(string $s): string
{
    return strtr(rawurlencode($s), ['%21' => '!', '%27' => "'", '%28' => '(', '%29' => ')', '%2A' => '*']);
}

/** Release a GD image. PHP 8+ frees it automatically (and 8.5 deprecates imagedestroy), PHP 7 needs the call. */
function free_image($img): void
{
    if (PHP_VERSION_ID < 80000 && is_resource($img)) {
        imagedestroy($img);
    }
}
