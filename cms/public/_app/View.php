<?php
declare(strict_types=1);

/** Renders a template file from _app/templates with the given variables. */
final class View
{
    public static function render(string $tpl, array $vars = []): string
    {
        $file = APP_DIR . '/templates/' . $tpl . '.php';
        if (!preg_match('/^[a-z0-9_]+$/', $tpl) || !is_file($file)) {
            throw new RuntimeException('Missing template ' . $tpl);
        }
        extract($vars, EXTR_SKIP);
        ob_start();
        try {
            include $file;
            return (string) ob_get_clean();
        } catch (Throwable $t) {
            ob_end_clean();
            throw $t;
        }
    }

    /** Full HTML document around a page body. */
    public static function document(string $lang, string $head, string $body, array $scripts = [], string $importMap = ''): string
    {
        return self::render('layout', compact('lang', 'head', 'body', 'scripts', 'importMap'));
    }
}
