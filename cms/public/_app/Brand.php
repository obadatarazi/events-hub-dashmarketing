<?php
declare(strict_types=1);

/** Site logo and site icon (favicon) processing: crops, resizes and writes the files the site needs. */
final class Brand
{
    public const DEFAULT_SQUARE = ['src' => 'og/logo-square.png', 'width' => 600, 'height' => 600];
    public const DEFAULT_WIDE = ['src' => 'og/logo-wide.png', 'width' => 1200, 'height' => 300];

    private static function dir(): string
    {
        $d = Media::uploadsDir() . '/site';
        if (!is_dir($d) && !@mkdir($d, 0755, true)) {
            throw new RuntimeException('not_writable');
        }
        return $d;
    }

    /** @return \GdImage|resource */
    private static function read(array $f)
    {
        if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            throw new RuntimeException('upload_failed');
        }
        if ($f['size'] > Media::MAX_BYTES) {
            throw new RuntimeException('too_big');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
        if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            throw new RuntimeException('bad_type');
        }
        if (!function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('no_gd');
        }
        $img = Media::load($f['tmp_name']);
        if (!$img) {
            throw new RuntimeException('bad_image');
        }
        return $img;
    }

    /** Transparent truecolor canvas. */
    private static function canvas(int $w, int $h, ?array $bg = null)
    {
        $c = imagecreatetruecolor($w, $h);
        imagealphablending($c, false);
        imagesavealpha($c, true);
        imagefill($c, 0, 0, $bg ? imagecolorallocate($c, $bg[0], $bg[1], $bg[2]) : imagecolorallocatealpha($c, 0, 0, 0, 127));
        imagealphablending($c, true);
        return $c;
    }

    /** Draws $src scaled to fit inside the box (x, y, w, h), centred. */
    private static function fit($dst, $src, int $x, int $y, int $w, int $h): void
    {
        $sw = imagesx($src);
        $sh = imagesy($src);
        $k = min($w / $sw, $h / $sh);
        $nw = max(1, (int) round($sw * $k));
        $nh = max(1, (int) round($sh * $k));
        imagecopyresampled($dst, $src, $x + (int) (($w - $nw) / 2), $y + (int) (($h - $nh) / 2), 0, 0, $nw, $nh, $sw, $sh);
    }

    /** Dark logos get a white backdrop, light logos a near-black one (for the places that cannot be transparent). */
    private static function backdrop($img): array
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $sum = 0.0;
        $n = 0;
        for ($i = 0; $i < 400; $i++) {
            $c = imagecolorat($img, random_int(0, $w - 1), random_int(0, $h - 1));
            if (((($c >> 24) & 0x7F)) > 100) {
                continue; // mostly transparent pixel
            }
            $sum += 0.299 * (($c >> 16) & 255) + 0.587 * (($c >> 8) & 255) + 0.114 * ($c & 255);
            $n++;
        }
        return ($n && $sum / $n < 110) ? [255, 255, 255] : [11, 13, 16];
    }

    private static function savePng($img, string $file): void
    {
        imagealphablending($img, false);
        imagesavealpha($img, true);
        if (!imagepng($img, $file, 7)) {
            throw new RuntimeException('not_writable');
        }
        @chmod($file, 0644);
    }

    /** @return array{logo:array,square:array,wide:array} */
    public static function saveLogo(array $f): array
    {
        $img = self::read($f);
        imagealphablending($img, false);
        imagesavealpha($img, true);
        // trim empty margins
        foreach ([IMG_CROP_TRANSPARENT, IMG_CROP_SIDES] as $mode) {
            $c = @imagecropauto($img, $mode);
            if ($c !== false && imagesx($c) > 8 && imagesy($c) > 8) {
                free_image($img);
                $img = $c;
                break;
            }
        }
        $w = imagesx($img);
        $h = imagesy($img);
        $k = min(1, 1200 / $w, 600 / $h);
        if ($k < 1) {
            $n = self::canvas((int) round($w * $k), (int) round($h * $k));
            imagealphablending($n, false);
            imagecopyresampled($n, $img, 0, 0, 0, 0, imagesx($n), imagesy($n), $w, $h);
            free_image($img);
            $img = $n;
        }
        $v = (string) time();
        $dir = self::dir();
        self::savePng($img, "$dir/logo-$v.png");
        $bg = self::backdrop($img);
        $sq = self::canvas(600, 600, $bg);
        self::fit($sq, $img, 60, 60, 480, 480);
        self::savePng($sq, "$dir/logo-square-$v.png");
        free_image($sq);
        $wd = self::canvas(1200, 300);
        self::fit($wd, $img, 30, 30, 1140, 240);
        self::savePng($wd, "$dir/logo-wide-$v.png");
        free_image($wd);
        $out = [
            'logo' => ['src' => "uploads/site/logo-$v.png", 'width' => imagesx($img), 'height' => imagesy($img)],
            'square' => ['src' => "uploads/site/logo-square-$v.png", 'width' => 600, 'height' => 600],
            'wide' => ['src' => "uploads/site/logo-wide-$v.png", 'width' => 1200, 'height' => 300],
        ];
        free_image($img);
        return $out;
    }

    /** @return array{base:string} path base without extension, files: -32 -48 -180 -192 -512 .png and .ico */
    public static function saveIcon(array $f): array
    {
        $img = self::read($f);
        $w = imagesx($img);
        $h = imagesy($img);
        $side = min($w, $h);
        if ($side < 192) {
            throw new RuntimeException('too_small');
        }
        $sq = self::canvas($side, $side);
        imagealphablending($sq, false);
        imagecopy($sq, $img, 0, 0, (int) (($w - $side) / 2), (int) (($h - $side) / 2), $side, $side);
        free_image($img);
        $v = (string) time();
        $dir = self::dir();
        $base = "fav-$v";
        $pngs = [];
        foreach ([512, 192, 180, 48, 32] as $s) {
            $c = $s === 180 ? self::canvas($s, $s, self::backdrop($sq)) : self::canvas($s, $s);
            imagealphablending($c, $s === 180);
            imagecopyresampled($c, $sq, 0, 0, 0, 0, $s, $s, $side, $side);
            self::savePng($c, "$dir/$base-$s.png");
            if ($s === 48 || $s === 32) {
                $pngs[$s] = (string) file_get_contents("$dir/$base-$s.png");
            }
            free_image($c);
        }
        free_image($sq);
        // ICO container holding PNG images
        $count = count($pngs);
        $head = pack('vvv', 0, 1, $count);
        $dirs = '';
        $data = '';
        $off = 6 + 16 * $count;
        foreach ($pngs as $s => $bin) {
            $dirs .= pack('CCCCvvVV', $s, $s, 0, 0, 1, 32, strlen($bin), $off + strlen($data));
            $data .= $bin;
        }
        if (@file_put_contents("$dir/$base.ico", $head . $dirs . $data) === false) {
            throw new RuntimeException('not_writable');
        }
        @chmod("$dir/$base.ico", 0644);
        return ['base' => "uploads/site/$base"];
    }
}
