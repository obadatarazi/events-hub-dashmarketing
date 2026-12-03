<?php
declare(strict_types=1);

/** Admin core: sessions, login/setup, throttling, CSRF, flash messages, i18n, layout. */
final class Admin
{
    private const IDLE = 8 * 3600;
    private static ?array $text = null;
    public static string $lang = 'en';

    // ---- request lifecycle ---------------------------------------------------------------------

    public static function start(): void
    {
        header('X-Robots-Tag: noindex, nofollow, noarchive');
        header('Cache-Control: no-store');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: same-origin');
        header("Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'");
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_name('eh_admin');
        session_set_cookie_params(['lifetime' => 0, 'path' => Config::basePath() . '/admin/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Strict']);
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        $sd = Config::dataDir() . '/sessions';
        if (!is_dir($sd)) {
            @mkdir($sd, 0700, true);
        }
        if (is_dir($sd) && is_writable($sd)) {
            session_save_path($sd);
        }
        session_start();
        if (isset($_SESSION['t']) && time() - (int) $_SESSION['t'] > self::IDLE) {
            $_SESSION = [];
        }
        $_SESSION['t'] = time();
        if (empty($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(24));
        }
        $l = $_GET['lang'] ?? $_COOKIE['eh_lang'] ?? 'en';
        self::$lang = $l === 'ar' ? 'ar' : 'en';
        if (isset($_GET['lang'])) {
            setcookie('eh_lang', self::$lang, ['expires' => time() + 86400 * 365, 'path' => Config::basePath() . '/admin/', 'samesite' => 'Strict', 'httponly' => true, 'secure' => $secure]);
        }
    }

    public static function t(string $key, array $vars = []): string
    {
        if (self::$text === null) {
            self::$text = require APP_DIR . '/admin/text.php';
        }
        $s = self::$text[self::$lang][$key] ?? self::$text['en'][$key] ?? $key;
        foreach ($vars as $k => $v) {
            $s = str_replace('{' . $k . '}', (string) $v, $s);
        }
        return $s;
    }

    public static function url(string $page = '', array $q = []): string
    {
        $q = array_filter(['p' => $page] + $q, static fn($v) => $v !== '' && $v !== null);
        return Config::basePath() . '/admin/' . ($q ? '?' . http_build_query($q) : '');
    }

    public static function redirect(string $to): void
    {
        header('Location: ' . $to);
        exit;
    }

    // ---- CSRF + flash --------------------------------------------------------------------------

    public static function csrf(): string
    {
        return (string) $_SESSION['csrf'];
    }

    public static function checkCsrf(): void
    {
        $sent = (string) ($_POST['_csrf'] ?? $_SERVER['HTTP_X_CSRF'] ?? '');
        if (!hash_equals(self::csrf(), $sent)) {
            http_response_code(400);
            exit(self::t('err_csrf'));
        }
    }

    public static function flash(string $msg, string $kind = 'ok'): void
    {
        $_SESSION['flash'][] = ['m' => $msg, 'k' => $kind];
    }

    /** @return array<int,array{m:string,k:string}> */
    public static function flashes(): array
    {
        $f = $_SESSION['flash'] ?? [];
        unset($_SESSION['flash']);
        return $f;
    }

    // ---- auth ----------------------------------------------------------------------------------

    private static function authFile(): string
    {
        return Config::dataDir() . '/admin.json';
    }

    public static function configured(): bool
    {
        return is_file(self::authFile());
    }

    public static function loggedIn(): bool
    {
        return !empty($_SESSION['uid']) && self::configured();
    }

    public static function requireLogin(): void
    {
        if (!self::configured()) {
            self::redirect(self::url('setup'));
        }
        if (!self::loggedIn()) {
            self::redirect(self::url('login'));
        }
    }

    private static function throttleFile(): string
    {
        return Config::dataDir() . '/login-throttle.json';
    }

    /** @return array{locked:bool,wait:int} */
    public static function throttle(): array
    {
        $all = is_file(self::throttleFile()) ? (json_decode((string) file_get_contents(self::throttleFile()), true) ?: []) : [];
        $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . APP_DIR);
        $fails = array_values(array_filter($all[$ip] ?? [], static fn($t) => $t > time() - 900));
        $locked = count($fails) >= 5;
        return ['locked' => $locked, 'wait' => $locked ? max(1, (int) ceil(($fails[0] + 900 - time()) / 60)) : 0];
    }

    private static function recordFailure(): void
    {
        $all = is_file(self::throttleFile()) ? (json_decode((string) file_get_contents(self::throttleFile()), true) ?: []) : [];
        $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . APP_DIR);
        $all[$ip] = array_values(array_filter($all[$ip] ?? [], static fn($t) => $t > time() - 900));
        $all[$ip][] = time();
        foreach ($all as $k => $v) {
            if (!array_filter($v, static fn($t) => $t > time() - 900)) {
                unset($all[$k]);
            }
        }
        @file_put_contents(self::throttleFile(), json_encode($all), LOCK_EX);
    }

    public static function login(string $email, string $password): bool
    {
        if (self::throttle()['locked']) {
            return false;
        }
        $a = json_decode((string) @file_get_contents(self::authFile()), true);
        // both checks always run, so a wrong email and a wrong password look the same
        $pwOk = is_array($a) && isset($a['hash']) && password_verify($password, $a['hash']);
        $mailOk = is_array($a) && isset($a['email']) && hash_equals(strtolower((string) $a['email']), strtolower(trim($email)));
        if (!$pwOk || !$mailOk) {
            self::recordFailure();
            usleep(400000);
            return false;
        }
        session_regenerate_id(true);
        $_SESSION['uid'] = 1;
        $_SESSION['csrf'] = bin2hex(random_bytes(24));
        if (password_needs_rehash($a['hash'], self::algo())) {
            self::savePassword($password);
        }
        @unlink(self::throttleFile());
        return true;
    }

    public static function email(): string
    {
        $a = json_decode((string) @file_get_contents(self::authFile()), true);
        return is_array($a) ? (string) ($a['email'] ?? '') : '';
    }

    public static function validEmail(string $e): bool
    {
        return strlen($e) <= 120 && filter_var($e, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(session_name(), '', time() - 3600, $p['path'], '', (bool) $p['secure'], true);
        }
        session_destroy();
    }

    private static function algo()
    {
        return defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
    }

    /** Stores the login. Without an email argument the stored email is kept. */
    public static function savePassword(string $password, ?string $email = null): void
    {
        $data = ['email' => strtolower(trim($email ?? self::email())), 'hash' => password_hash($password, self::algo()), 'created' => gmdate('c')];
        file_put_contents(self::authFile(), json_encode($data), LOCK_EX);
        @chmod(self::authFile(), 0640);
    }

    /** Changes only the email (password hash kept). */
    public static function saveEmail(string $email): void
    {
        $a = json_decode((string) @file_get_contents(self::authFile()), true);
        if (is_array($a)) {
            $a['email'] = strtolower(trim($email));
            file_put_contents(self::authFile(), json_encode($a), LOCK_EX);
        }
    }

    /** Setup code: a secret the owner finds in the upload package (_app/setup.key). Stops a stranger claiming a fresh install. */
    public static function setupKeyFile(): string
    {
        return APP_DIR . '/setup.key';
    }

    public static function setupKeyOk(string $given): bool
    {
        $f = self::setupKeyFile();
        if (!is_file($f)) {
            return false;
        }
        $real = trim((string) file_get_contents($f));
        return strlen($real) >= 12 && hash_equals($real, trim($given));
    }

    public static function passwordProblem(string $p): ?string
    {
        if (strlen($p) < 10) {
            return 'pw_short';
        }
        if (!preg_match('/[A-Za-z]/', $p) || !preg_match('/\d/', $p)) {
            return 'pw_weak';
        }
        return null;
    }

    /** Inline SVG icon (24px grid, stroke follows the text colour). */
    public static function icon(string $name): string
    {
        static $p = [
            'dash' => '<rect x="3" y="3" width="7" height="9" rx="1.6"/><rect x="14" y="3" width="7" height="5" rx="1.6"/><rect x="14" y="12" width="7" height="9" rx="1.6"/><rect x="3" y="16" width="7" height="5" rx="1.6"/>',
            'site' => '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
            'ui' => '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
            'pages' => '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
            'projects' => '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
            'media' => '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
            'history' => '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
            'settings' => '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
            'logout' => '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
            'external' => '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
            'plus' => '<path d="M12 5v14M5 12h14"/>',
            'mail' => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
            'lock' => '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
            'eye' => '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
            'menu' => '<path d="M4 6h16M4 12h16M4 18h16"/>',
            'upload' => '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
            'globe' => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
            'shield' => '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
            'palette' => '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7" r="1.1"/><circle cx="15" cy="7.5" r="1.1"/>',
            'search' => '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
            'tools' => '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z"/>',
            'bolt' =>'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
            'panel' => '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
            'refresh' => '<path d="M20 12a8 8 0 1 1-2.5-5.8L20 8"/><path d="M20 3v5h-5"/>',
            'undo' => '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
        ];
        return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . ($p[$name] ?? '') . '</svg>';
    }

    // ---- rendering -----------------------------------------------------------------------------

    public static function render(string $view, array $vars = [], string $title = ''): void
    {
        $vars['title'] = $title;
        $file = APP_DIR . '/admin/' . $view . '.php';
        extract($vars, EXTR_SKIP);
        ob_start();
        include $file;
        $content = (string) ob_get_clean();
        $bare = in_array($view, ['login', 'setup'], true);
        include APP_DIR . '/admin/layout.php';
    }

    public static function json(array $data, int $code = 200): void
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }
}

/** Translate an admin label. */
function __t(string $key, array $vars = []): string
{
    return Admin::t($key, $vars);
}
