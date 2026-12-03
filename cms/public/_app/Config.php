<?php
declare(strict_types=1);

/** Where things live: URL base path, data directory, first-run seeding. */
final class Config
{
    private static ?string $dataDir = null;
    private static ?string $base = null;

    public static function boot(): void
    {
        self::ensureSeeded();
    }

    /** URL path of the folder this site is served from, e.g. "/events" ("" when served at the domain root). */
    public static function basePath(): string
    {
        if (self::$base === null) {
            $script = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/index.php');
            $dir = rtrim(dirname($script), '/');
            // admin/*.php lives one level deeper
            if (substr($dir, -6) === '/admin') {
                $dir = substr($dir, 0, -6);
            }
            self::$base = $dir === '.' ? '' : $dir;
        }
        return self::$base;
    }

    /**
     * Folder for editable content, history and cache. Preferred: a sibling of public_html (never web-readable).
     * Fallback: _data/ inside this folder, protected by .htaccess.
     */
    public static function dataDir(): string
    {
        if (self::$dataDir !== null) {
            return self::$dataDir;
        }
        $env = getenv('EVENTS_DATA_DIR');
        if (is_string($env) && $env !== '') {
            return self::$dataDir = rtrim($env, '/');
        }
        $name = basename(PUBLIC_DIR) . '-data';
        $docRoot = rtrim((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''), '/');
        $candidates = [];
        if ($docRoot !== '') {
            $candidates[] = dirname($docRoot) . '/' . $name;
        }
        foreach ($candidates as $dir) {
            if (is_dir($dir) && is_writable($dir)) {
                return self::$dataDir = $dir;
            }
            if (!is_dir($dir) && is_writable(dirname($dir)) && @mkdir($dir, 0750)) {
                return self::$dataDir = $dir;
            }
        }
        $inside = PUBLIC_DIR . '/_data';
        if (!is_dir($inside)) {
            @mkdir($inside, 0750);
        }
        $ht = $inside . '/.htaccess';
        if (!is_file($ht)) {
            @file_put_contents($ht, "# private folder\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n");
        }
        return self::$dataDir = $inside;
    }

    public static function dataIsInsideWebroot(): bool
    {
        return strpos(self::dataDir() . '/', PUBLIC_DIR . '/') === 0;
    }

    /** Copy _seed/ into the data folder the first time (or when a file is missing). Never overwrites. */
    private static function ensureSeeded(): void
    {
        $data = self::dataDir();
        if (is_file($data . '/site.json')) {
            return;
        }
        $seed = PUBLIC_DIR . '/_seed';
        if (!is_dir($seed)) {
            return;
        }
        foreach (['', 'pages', 'projects', 'history', 'cache'] as $d) {
            @mkdir($data . ($d === '' ? '' : '/' . $d), 0750, true);
        }
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($seed, FilesystemIterator::SKIP_DOTS));
        foreach ($it as $f) {
            /** @var SplFileInfo $f */
            if ($f->getFilename() === '.htaccess') {
                continue;
            }
            $rel = substr($f->getPathname(), strlen($seed) + 1);
            $dest = $data . '/' . $rel;
            if (!is_file($dest)) {
                @mkdir(dirname($dest), 0750, true);
                @copy($f->getPathname(), $dest);
            }
        }
    }
}
