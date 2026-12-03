<?php
declare(strict_types=1);

/** Share cards (1200x630 JPEG: the page photo, a dark fade, the lime bar and the logo). GD port of web/scripts/make-og.mjs. */
final class Cards
{
    private const W = 1200;
    private const H = 630;

    public static function available(): bool
    {
        return function_exists('imagecreatetruecolor') && function_exists('imagejpeg');
    }

    /** Draws assets/<bgRel> as a share card into assets/og/<key>.jpg. Returns false (and leaves the old card) when it cannot. */
    public static function make(string $key, string $bgRel): bool
    {
        if (!self::available() || !preg_match('/^[a-z0-9][a-z0-9-]*$/', $key)) {
            return false;
        }
        $src = Media::resolve($bgRel);
        $logoFile = PUBLIC_DIR . '/assets/og/logo-trim.png';
        $own = Content::identity()['logo'];
        if (is_array($own) && !empty($own['src']) && ($lf = Media::resolve($own['src'])) !== null) {
            $logoFile = $lf;
        }
        if ($src === null || !is_file($logoFile)) {
            return false;
        }
        $bg = Media::load($src);
        if (!$bg) {
            return false;
        }
        $W = self::W;
        $H = self::H;
        $sw = imagesx($bg);
        $sh = imagesy($bg);
        $scale = max($W / $sw, $H / $sh);
        $cw = (int) round($W / $scale);
        $ch = (int) round($H / $scale);
        $cx = (int) max(0, min($sw - $cw, round(($sw - $cw) / 2)));
        $cy = (int) max(0, min($sh - $ch, round(($sh - $ch) * 0.4))); // keep a little more of the top
        $canvas = imagecreatetruecolor($W, $H);
        imagecopyresampled($canvas, $bg, 0, 0, $cx, $cy, $W, $H, $cw, $ch);
        free_image($bg);

        // fade: transparent at 38% height to 92% black at the bottom
        imagealphablending($canvas, true);
        $from = (int) round($H * 0.38);
        for ($y = $from; $y < $H; $y++) {
            $t = ($y - $from) / ($H - $from);
            $alpha = (int) round(127 - 127 * 0.92 * $t); // 127 = transparent, 0 = opaque
            $c = imagecolorallocatealpha($canvas, 0, 0, 0, max(0, min(127, $alpha)));
            imagefilledrectangle($canvas, 0, $y, $W, $y, $c);
        }
        // lime bar
        $stops = [[0x7E, 0xD9, 0x57], [0xBE, 0xFA, 0x02], [0xE4, 0xFF, 0x3A]];
        for ($x = 0; $x < $W; $x++) {
            $p = $x / ($W - 1);
            [$a, $b, $k] = $p < 0.55 ? [$stops[0], $stops[1], $p / 0.55] : [$stops[1], $stops[2], ($p - 0.55) / 0.45];
            $col = imagecolorallocate($canvas, (int) ($a[0] + ($b[0] - $a[0]) * $k), (int) ($a[1] + ($b[1] - $a[1]) * $k), (int) ($a[2] + ($b[2] - $a[2]) * $k));
            imageline($canvas, $x, $H - 10, $x, $H - 1, $col);
        }
        // logo, 400 px wide, bottom-left
        $logo = imagecreatefrompng($logoFile);
        if ($logo) {
            $lw = 400;
            $lh = (int) round(imagesy($logo) / imagesx($logo) * $lw);
            imagealphablending($canvas, true);
            imagecopyresampled($canvas, $logo, 48, $H - $lh - 44, 0, 0, $lw, $lh, imagesx($logo), imagesy($logo));
            free_image($logo);
        }
        $dir = PUBLIC_DIR . '/assets/og';
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            return false;
        }
        $tmp = $dir . '/.' . $key . '.tmp';
        $ok = imagejpeg($canvas, $tmp, 82) && @rename($tmp, $dir . '/' . $key . '.jpg');
        free_image($canvas);
        return $ok;
    }

    /** Regenerates the cards a content file needs (both languages). @return string[] keys written */
    public static function forProject(array $raw): array
    {
        $done = [];
        foreach (['ar', 'en'] as $l) {
            $bg = $raw[$l]['seo']['image']['src'] ?? ($raw['en']['seo']['image']['src'] ?? '');
            $key = 'project-' . $raw['slug'] . '-' . $l;
            if ($bg !== '' && self::make($key, $bg)) {
                $done[] = $key;
            }
        }
        return $done;
    }

    public static function forPage(array $raw): array
    {
        $done = [];
        foreach (['ar', 'en'] as $l) {
            $bg = $raw[$l]['seo']['shareImage'] ?? '';
            $key = 'page-' . $raw['id'] . '-' . $l;
            if ($bg !== '' && self::make($key, $bg)) {
                $done[] = $key;
            }
        }
        return $done;
    }

    /** Removes the cards of a deleted project (kind "project", slug) or page (kind "page", id). */
    public static function remove(string $kind, string $id): void
    {
        foreach (['ar', 'en'] as $l) {
            $f = PUBLIC_DIR . '/assets/og/' . $kind . '-' . $id . '-' . $l . '.jpg';
            if (is_file($f)) {
                @unlink($f);
            }
        }
    }
}
