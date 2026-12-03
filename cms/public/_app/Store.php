<?php
declare(strict_types=1);

/**
 * JSON file store with locking, atomic writes, history snapshots and a revision counter.
 * Relative names look like "site.json", "ui.json", "pages/faq.json", "projects/hitech-damascus.json".
 */
final class Store
{
    /** @var array<string,mixed> */
    private static array $memo = [];
    public const HISTORY_KEEP = 50;
    public const HISTORY_DAYS = 90;

    private static function valid(string $rel): bool
    {
        return (bool) preg_match('#^(?:(?:pages|projects)/[a-z0-9][a-z0-9-]{0,80}|site|ui)\.json$#', $rel);
    }

    public static function path(string $rel): string
    {
        if (!self::valid($rel)) {
            throw new InvalidArgumentException('Bad content name');
        }
        return Config::dataDir() . '/' . $rel;
    }

    /** Live preview only: makes read() return this draft instead of the stored file for the rest of the request. Never written to disk. */
    public static function overlay(string $rel, $data): void
    {
        self::path($rel); // validates the name
        self::$memo[$rel] = $data;
    }

    /** @return mixed */
    public static function read(string $rel, $default = null)
    {
        if (array_key_exists($rel, self::$memo)) {
            return self::$memo[$rel];
        }
        $file = self::path($rel);
        if (!is_file($file)) {
            return $default;
        }
        $raw = file_get_contents($file);
        $data = $raw === false ? null : json_decode($raw, true);
        return self::$memo[$rel] = ($data === null ? $default : $data);
    }

    /** @return string[] ids (file names without .json) in a content folder */
    public static function ids(string $dir): array
    {
        if (!in_array($dir, ['pages', 'projects'], true)) {
            throw new InvalidArgumentException('Bad folder');
        }
        $out = [];
        foreach (glob(Config::dataDir() . '/' . $dir . '/*.json') ?: [] as $f) {
            $out[] = basename($f, '.json');
        }
        sort($out);
        return $out;
    }

    /** Writes a content file. The previous version is kept in history/. */
    public static function write(string $rel, array $data, string $note = '', string $who = 'admin'): void
    {
        $file = self::path($rel);
        @mkdir(dirname($file), 0750, true);
        $lock = fopen(Config::dataDir() . '/.lock', 'c');
        if ($lock === false) {
            throw new RuntimeException('Cannot lock data folder');
        }
        flock($lock, LOCK_EX);
        try {
            if (is_file($file)) {
                self::snapshot($rel, (string) file_get_contents($file), $note, $who);
            }
            $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR) . "\n";
            $tmp = $file . '.tmp' . bin2hex(random_bytes(4));
            $written = file_put_contents($tmp, $json) !== false;
            if ($written) {
                @chmod($tmp, 0640); // private: readable by the site only
            }
            if (!$written || !rename($tmp, $file)) {
                @unlink($tmp);
                throw new RuntimeException('Cannot write ' . $rel);
            }
            unset(self::$memo[$rel]);
            self::bump();
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    /** Deletes a content file (the old content stays in history so it can be restored). */
    public static function delete(string $rel, string $note = '', string $who = 'admin'): void
    {
        $file = self::path($rel);
        if (!is_file($file)) {
            return;
        }
        $lock = fopen(Config::dataDir() . '/.lock', 'c');
        flock($lock, LOCK_EX);
        try {
            self::snapshot($rel, (string) file_get_contents($file), $note !== '' ? $note : 'deleted', $who);
            unlink($file);
            unset(self::$memo[$rel]);
            self::bump();
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    // ---- history -------------------------------------------------------------------------------

    private static function histDir(string $rel): string
    {
        return Config::dataDir() . '/history/' . str_replace('/', '__', substr($rel, 0, -5));
    }

    private static function snapshot(string $rel, string $oldJson, string $note, string $who): void
    {
        $dir = self::histDir($rel);
        @mkdir($dir, 0750, true);
        $id = gmdate('Ymd-His') . '-' . substr(bin2hex(random_bytes(2)), 0, 3);
        $entry = ['id' => $id, 'time' => gmdate('c'), 'note' => $note, 'by' => $who, 'content' => json_decode($oldJson, true)];
        file_put_contents($dir . '/' . $id . '.json', json_encode($entry, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        @chmod($dir . '/' . $id . '.json', 0640);
        self::prune($dir);
    }

    private static function prune(string $dir): void
    {
        $files = glob($dir . '/*.json') ?: [];
        rsort($files);
        $cut = time() - self::HISTORY_DAYS * 86400;
        foreach ($files as $i => $f) {
            if ($i >= self::HISTORY_KEEP && filemtime($f) < $cut) {
                @unlink($f);
            }
        }
        // hard cap so the folder cannot grow forever
        foreach (array_slice($files, 200) as $f) {
            @unlink($f);
        }
    }

    /** @return array<int,array{id:string,time:string,note:string,by:string}> newest first */
    public static function history(string $rel): array
    {
        $dir = self::histDir($rel);
        $files = glob($dir . '/*.json') ?: [];
        rsort($files);
        $out = [];
        foreach ($files as $f) {
            $e = json_decode((string) file_get_contents($f), true);
            if (is_array($e)) {
                $out[] = ['id' => (string) $e['id'], 'time' => (string) $e['time'], 'note' => (string) ($e['note'] ?? ''), 'by' => (string) ($e['by'] ?? '')];
            }
        }
        return $out;
    }

    /** @return mixed the content stored in one history entry */
    public static function historyContent(string $rel, string $id)
    {
        if (!preg_match('/^\d{8}-\d{6}-[0-9a-f]{3}$/', $id)) {
            return null;
        }
        $f = self::histDir($rel) . '/' . $id . '.json';
        if (!is_file($f)) {
            return null;
        }
        $e = json_decode((string) file_get_contents($f), true);
        return is_array($e) ? ($e['content'] ?? null) : null;
    }

    /** Every file that has history, including files deleted from the live tree. @return string[] rel names */
    public static function historyFiles(): array
    {
        $out = [];
        foreach (glob(Config::dataDir() . '/history/*', GLOB_ONLYDIR) ?: [] as $d) {
            $out[] = str_replace('__', '/', basename($d)) . '.json';
        }
        sort($out);
        return $out;
    }

    // ---- revision (cache key) ------------------------------------------------------------------

    public static function rev(): string
    {
        $f = Config::dataDir() . '/.rev';
        $v = is_file($f) ? trim((string) file_get_contents($f)) : '';
        return $v !== '' ? $v : '0';
    }

    /** Called after every content change: new revision, old rendered pages are dropped. */
    public static function bump(): void
    {
        $dir = Config::dataDir();
        file_put_contents($dir . '/.rev', (string) (int) (microtime(true) * 1000));
        self::$memo = [];
        Cache::purge();
    }
}
