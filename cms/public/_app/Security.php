<?php
declare(strict_types=1);

/** Security headers (public site and admin), Content-Security-Policy with script hashes, the security log. */
final class Security
{
    public static function isHttps(): bool
    {
        return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    }

    /** Headers every response carries (HTML pages, redirects, generated files). */
    public static function common(): void
    {
        if (function_exists('header_remove')) {
            @header_remove('X-Powered-By');
        }
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('X-Frame-Options: SAMEORIGIN');
        header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()');
        header('Cross-Origin-Opener-Policy: same-origin');
        if (self::isHttps()) {
            header('Strict-Transport-Security: max-age=31536000'); // no includeSubDomains / preload: other sub-domains of the company are not ours to decide
        }
    }

    /**
     * Content-Security-Policy for a public HTML page. Inline scripts that run code are allowed only by their exact hash,
     * so an injected script can not execute. Set "csp_off": true in data/config.json to switch it off in an emergency.
     */
    public static function csp(string $html, bool $framedByAdmin = false): void
    {
        if (Content::flag('csp_off')) {
            return;
        }
        $hashes = [];
        if (preg_match_all('#<script\b([^>]*)>(.*?)</script>#is', $html, $m, PREG_SET_ORDER)) {
            foreach ($m as $s) {
                if (preg_match('/\bsrc\s*=/i', $s[1]) || preg_match('/type\s*=\s*["\']?(application\/(ld\+)?json)/i', $s[1])) {
                    continue; // external files are covered by 'self'; JSON data blocks are never executed
                }
                $hashes[] = "'sha256-" . base64_encode(hash('sha256', $s[2], true)) . "'";
            }
        }
        $ga = strpos($html, 'googletagmanager.com') !== false;
        $script = "'self' " . implode(' ', array_unique($hashes)) . ($ga ? ' https://www.googletagmanager.com' : '');
        $connect = "'self'" . ($ga ? ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com' : '');
        $img = "'self' data: blob:" . ($ga ? ' https://*.google-analytics.com https://*.googletagmanager.com' : '');
        $csp = "default-src 'self'; script-src " . trim($script) . "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com;"
            . " img-src $img; media-src 'self' blob:; connect-src $connect; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
        if (self::isHttps() && !$framedByAdmin) {
            $csp .= '; upgrade-insecure-requests';
        }
        header('Content-Security-Policy: ' . $csp);
    }

    // ---- security log (data/logs/security.log, one JSON line per event) -------------------------

    private static function logFile(): string
    {
        return Config::dataDir() . '/logs/security.log';
    }

    public static function log(string $event, string $detail = ''): void
    {
        $f = self::logFile();
        @mkdir(dirname($f), 0750, true);
        if (is_file($f) && filesize($f) > 262144) {
            @rename($f, $f . '.1'); // keep the previous file, drop anything older
        }
        $line = json_encode([
            't' => gmdate('c'),
            'e' => $event,
            'ip' => (string) ($_SERVER['REMOTE_ADDR'] ?? ''),
            'ua' => substr(preg_replace('/[^\x20-\x7E]/', '', (string) ($_SERVER['HTTP_USER_AGENT'] ?? '')) ?? '', 0, 90),
            'd' => substr($detail, 0, 120),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
        @file_put_contents($f, $line, FILE_APPEND | LOCK_EX);
        @chmod($f, 0640);
    }

    /** @return array<int,array{t:string,e:string,ip:string,ua:string,d:string}> newest first */
    public static function recent(int $n = 15): array
    {
        $f = self::logFile();
        if (!is_file($f)) {
            return [];
        }
        $lines = array_slice(file($f, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [], -$n);
        $out = [];
        foreach (array_reverse($lines) as $l) {
            $j = json_decode($l, true);
            if (is_array($j)) {
                $out[] = $j + ['t' => '', 'e' => '', 'ip' => '', 'ua' => '', 'd' => ''];
            }
        }
        return $out;
    }

    /** Rejects a POST that did not come from this site (on top of the SameSite=Strict cookie and the CSRF token). */
    public static function sameOrigin(): bool
    {
        $o = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
        if ($o === '' || $o === 'null') {
            return $o === '' || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'same-origin';
        }
        $host = (string) parse_url($o, PHP_URL_HOST) . (parse_url($o, PHP_URL_PORT) ? ':' . parse_url($o, PHP_URL_PORT) : '');
        return strcasecmp($host, (string) ($_SERVER['HTTP_HOST'] ?? '')) === 0;
    }
}
