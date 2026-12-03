<?php
declare(strict_types=1);

/** Image uploads (checked, re-encoded, resized) and the media library. Files live in assets/uploads/YYYY/MM/. */
final class Media
{
    public const MAX_BYTES = 15 * 1024 * 1024;
    public const MAX_SIDE = 2000;

    public static function uploadsDir(): string
    {
        return PUBLIC_DIR . '/assets/uploads';
    }

    /** Safe absolute path for an asset reference like "photos/x/y.jpg" or "uploads/2026/12/z.jpg", or null. */
    public static function resolve(string $rel): ?string
    {
        if (!preg_match('#^(photos|uploads|og)/[A-Za-z0-9._/-]+$#', $rel) || strpos($rel, '..') !== false) {
            return null;
        }
        $f = PUBLIC_DIR . '/assets/' . $rel;
        return is_file($f) ? $f : null;
    }

    /** @return \GdImage|resource|false */
    public static function load(string $file)
    {
        $info = @getimagesize($file);
        if (!$info || $info[0] < 1 || $info[1] < 1 || $info[0] * $info[1] > 24000000) {
            return false; // not an image, or so many pixels that decoding could exhaust the server's memory
        }
        switch ($info[2]) {
            case IMAGETYPE_JPEG:
                return @imagecreatefromjpeg($file);
            case IMAGETYPE_PNG:
                return @imagecreatefrompng($file);
            case IMAGETYPE_WEBP:
                return function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($file) : false;
            case IMAGETYPE_GIF:
                return @imagecreatefromgif($file);
        }
        return false;
    }

    /** Applies the EXIF orientation of a JPEG so phone photos are not sideways. */
    private static function orient($img, string $file)
    {
        if (!function_exists('exif_read_data') || !function_exists('imagerotate')) {
            return $img;
        }
        $exif = @exif_read_data($file);
        $o = $exif['Orientation'] ?? 1;
        $deg = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
        if ($deg) {
            $r = imagerotate($img, $deg, 0);
            if ($r) {
                free_image($img);
                return $r;
            }
        }
        return $img;
    }

    /**
     * Stores one uploaded file. Returns ['path'=>'uploads/..', 'width'=>, 'height'=>] or throws RuntimeException with a message key.
     * @param array{tmp_name:string,error:int,size:int,name:string} $f
     */
    public static function store(array $f): array
    {
        if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
            throw new RuntimeException('upload_failed');
        }
        if ($f['size'] > self::MAX_BYTES) {
            throw new RuntimeException('too_big');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
        if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            throw new RuntimeException('bad_type');
        }
        if (!function_exists('imagecreatetruecolor')) {
            throw new RuntimeException('no_gd');
        }
        $img = self::load($f['tmp_name']);
        if (!$img) {
            throw new RuntimeException('bad_image');
        }
        if ($mime === 'image/jpeg') {
            $img = self::orient($img, $f['tmp_name']);
        }
        $w = imagesx($img);
        $h = imagesy($img);
        $k = min(1, self::MAX_SIDE / max($w, $h));
        if ($k < 1) {
            $nw = (int) round($w * $k);
            $nh = (int) round($h * $k);
            $n = imagecreatetruecolor($nw, $nh);
            imagealphablending($n, false);
            imagesavealpha($n, true);
            imagefill($n, 0, 0, imagecolorallocatealpha($n, 0, 0, 0, 127));
            imagecopyresampled($n, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
            free_image($img);
            $img = $n;
            $w = $nw;
            $h = $nh;
        }
        $alpha = ($mime === 'image/png' || $mime === 'image/webp' || $mime === 'image/gif') && self::hasAlpha($img);
        $ext = $alpha ? 'png' : 'jpg';
        $dir = self::uploadsDir() . '/' . date('Y') . '/' . date('m');
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) {
            throw new RuntimeException('not_writable');
        }
        $base = strtolower(preg_replace('/[^a-z0-9]+/i', '-', pathinfo((string) $f['name'], PATHINFO_FILENAME)) ?? '');
        $base = trim(substr($base, 0, 40), '-') ?: 'image';
        $name = $base . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
        $dest = $dir . '/' . $name;
        if ($ext === 'png') {
            imagealphablending($img, false);
            imagesavealpha($img, true);
            $ok = imagepng($img, $dest, 7);
        } else {
            $flat = imagecreatetruecolor($w, $h);
            imagefill($flat, 0, 0, imagecolorallocate($flat, 255, 255, 255));
            imagecopy($flat, $img, 0, 0, 0, 0, $w, $h);
            $ok = imagejpeg($flat, $dest, 85);
            free_image($flat);
        }
        free_image($img);
        if (!$ok) {
            throw new RuntimeException('not_writable');
        }
        @chmod($dest, 0644);
        self::guard();
        return ['path' => 'uploads/' . date('Y') . '/' . date('m') . '/' . $name, 'width' => $w, 'height' => $h];
    }

    private static function hasAlpha($img): bool
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $step = max(1, (int) floor(max($w, $h) / 64));
        for ($y = 0; $y < $h; $y += $step) {
            for ($x = 0; $x < $w; $x += $step) {
                if (((imagecolorat($img, $x, $y) >> 24) & 0x7F) > 8) {
                    return true;
                }
            }
        }
        return false;
    }

    /** uploads/ never runs scripts (belt and braces: files are re-encoded images anyway). */
    private static function guard(): void
    {
        $f = self::uploadsDir() . '/.htaccess';
        if (!is_file($f)) {
            @file_put_contents($f, "# uploaded images only\nOptions -Indexes -ExecCGI\n<FilesMatch \"\\.(?i:php[0-9]?|phtml|phar|pl|py|cgi)$\">\n  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n  <IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n  </IfModule>\n</FilesMatch>\n");
        }
    }

    /** @return array<int,array{path:string,width:int,height:int,bytes:int,time:int,source:string}> newest first */
    public static function library(string $source = 'uploads'): array
    {
        $root = PUBLIC_DIR . '/assets/' . ($source === 'photos' ? 'photos' : 'uploads');
        $out = [];
        if (!is_dir($root)) {
            return $out;
        }
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
        foreach ($it as $f) {
            /** @var SplFileInfo $f */
            if (!$f->isFile() || !preg_match('/\.(jpe?g|png|webp|gif)$/i', $f->getFilename())) {
                continue;
            }
            $size = @getimagesize($f->getPathname());
            $out[] = [
                'path' => ($source === 'photos' ? 'photos/' : 'uploads/') . str_replace('\\', '/', substr($f->getPathname(), strlen($root) + 1)),
                'width' => (int) ($size[0] ?? 0), 'height' => (int) ($size[1] ?? 0), 'bytes' => (int) $f->getSize(), 'time' => (int) $f->getMTime(), 'source' => $source,
            ];
        }
        usort($out, static fn($a, $b) => $source === 'photos' ? strcmp($a['path'], $b['path']) : $b['time'] <=> $a['time']);
        return $out;
    }

    /** Which content files mention this asset path? @return string[] */
    public static function usedIn(string $path): array
    {
        $hits = [];
        $files = ['site.json', 'ui.json'];
        foreach (Store::ids('pages') as $id) {
            $files[] = "pages/$id.json";
        }
        foreach (Store::ids('projects') as $id) {
            $files[] = "projects/$id.json";
        }
        foreach ($files as $rel) {
            $raw = @file_get_contents(Store::path($rel));
            if ($raw !== false && strpos($raw, '"' . $path . '"') !== false) {
                $hits[] = $rel;
            }
        }
        return $hits;
    }

    public static function delete(string $path): bool
    {
        if (strpos($path, 'uploads/') !== 0) {
            return false;
        }
        $f = self::resolve($path);
        return $f !== null && count(self::usedIn($path)) === 0 && @unlink($f);
    }

    /** Fixes width/height of every {src,width,height} object inside content, from the real files. */
    public static function fixSizes(&$node): void
    {
        if (!is_array($node)) {
            return;
        }
        if (isset($node['src']) && is_string($node['src']) && array_key_exists('width', $node)) {
            $f = self::resolve($node['src']);
            $info = $f ? @getimagesize($f) : false;
            if ($info) {
                $node['width'] = (int) $info[0];
                $node['height'] = (int) $info[1];
            }
        }
        foreach ($node as &$child) {
            if (is_array($child)) {
                self::fixSizes($child);
            }
        }
    }
}
