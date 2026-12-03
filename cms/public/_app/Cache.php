<?php
declare(strict_types=1);

/** Rendered-page cache. Keyed by the content revision, so any save invalidates everything. */
final class Cache
{
    private static function dir(): string
    {
        return Config::dataDir() . '/cache';
    }

    /** Newest code file time: deploying new templates must not serve pages rendered by the old ones. */
    private static function codeStamp(): string
    {
        static $stamp = null;
        if ($stamp === null) {
            $max = 0;
            foreach (array_merge(glob(APP_DIR . '/*.php') ?: [], glob(APP_DIR . '/templates/*.php') ?: []) as $f) {
                $max = max($max, (int) filemtime($f));
            }
            $stamp = (string) $max;
        }
        return $stamp;
    }

    private static function file(string $key): string
    {
        return self::dir() . '/' . Store::rev() . '-' . self::codeStamp() . '-' . sha1($key) . '.cache';
    }

    public static function get(string $key): ?string
    {
        $f = self::file($key);
        if (!is_file($f)) {
            return null;
        }
        $v = file_get_contents($f);
        return $v === false ? null : $v;
    }

    public static function put(string $key, string $value): void
    {
        $dir = self::dir();
        if (!is_dir($dir) && !@mkdir($dir, 0750, true)) {
            return;
        }
        $f = self::file($key);
        $tmp = $f . '.' . bin2hex(random_bytes(3));
        if (@file_put_contents($tmp, $value) !== false) {
            @rename($tmp, $f);
        }
    }

    public static function purge(): void
    {
        foreach (glob(self::dir() . '/*.cache') ?: [] as $f) {
            @unlink($f);
        }
    }
}
