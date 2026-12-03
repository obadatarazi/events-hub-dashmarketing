<?php
declare(strict_types=1);

/**
 * Allow-list sanitiser for content text. Keeps only b, strong, em, i, br, bdi[dir], a[href] (class u), span (class script or hl, dir).
 * Text between tags is left exactly as typed (so "A & B" stays "A & B"); a stray "<" becomes &lt;.
 */
final class Sanitize
{
    private const SIMPLE = ['b' => 'b', 'strong' => 'b', 'em' => 'em', 'i' => 'em', 'br' => 'br'];

    public static function text($value, bool $trim = true): string
    {
        $s = str_replace(["\r\n", "\r"], "\n", (string) $value);
        $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $s) ?? '';
        $len = strlen($s);
        $out = '';
        $stack = [];
        $i = 0;
        while ($i < $len) {
            $lt = strpos($s, '<', $i);
            if ($lt === false) {
                $out .= substr($s, $i);
                break;
            }
            $out .= substr($s, $i, $lt - $i);
            if (preg_match('/\G<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|\'[^\']*\'|[^>"\'])*)>/A', $s, $m, 0, $lt)) {
                $closing = $m[1] === '/';
                $name = strtolower($m[2]);
                $out .= self::tag($closing, $name, $m[3], $stack);
                $i = $lt + strlen($m[0]);
            } elseif (preg_match('/\G<!--.*?-->/As', $s, $m, 0, $lt)) {
                $i = $lt + strlen($m[0]); // comments dropped
            } else {
                $out .= '&lt;';
                $i = $lt + 1;
            }
        }
        while ($stack) {
            $out .= '</' . array_pop($stack) . '>';
        }
        return $trim ? trim($out) : $out;
    }

    /** @param string[] $stack */
    private static function tag(bool $closing, string $name, string $attrs, array &$stack): string
    {
        if ($name === 'br') {
            return $closing ? '' : '<br>';
        }
        $out = in_array($name, ['script', 'style'], true) ? null : (self::SIMPLE[$name] ?? ($name === 'bdi' || $name === 'a' || $name === 'span' ? $name : null));
        if ($out === null) {
            return ''; // tag dropped, its text stays
        }
        if ($closing) {
            $at = array_search($out, array_reverse($stack, true), true);
            if ($at === false) {
                return '';
            }
            $html = '';
            while ($stack) {
                $top = array_pop($stack);
                $html .= '</' . $top . '>';
                if ($top === $out) {
                    break;
                }
            }
            return $html;
        }
        $a = self::attrs($attrs);
        if ($out === 'a') {
            $href = self::href($a['href'] ?? '');
            if ($href === null) {
                return '';
            }
            $ext = preg_match('#^https?://#i', $href) === 1;
            $stack[] = 'a';
            $cls = isset($a['class']) && trim($a['class']) === 'u' ? ' class="u"' : '';
            return '<a' . $cls . ' href="' . htmlspecialchars($href, ENT_QUOTES, 'UTF-8') . '"' . ($ext ? ' target="_blank" rel="noopener"' : '') . '>';
        }
        if ($out === 'span') {
            $cls = isset($a['class']) && in_array(trim($a['class']), ['script', 'hl'], true) ? trim($a['class']) : '';
            $dir = isset($a['dir']) && in_array(strtolower($a['dir']), ['ltr', 'rtl'], true) ? strtolower($a['dir']) : '';
            if ($cls === '' && $dir === '') {
                return ''; // plain spans carry nothing we need
            }
            $stack[] = 'span';
            return '<span' . ($cls !== '' ? ' class="' . $cls . '"' : '') . ($dir !== '' ? ' dir="' . $dir . '"' : '') . '>';
        }
        if ($out === 'bdi') {
            $dir = isset($a['dir']) && in_array(strtolower($a['dir']), ['ltr', 'rtl'], true) ? ' dir="' . strtolower($a['dir']) . '"' : '';
            $stack[] = 'bdi';
            return '<bdi' . $dir . '>';
        }
        $stack[] = $out;
        return '<' . $out . '>';
    }

    /** @return array<string,string> */
    private static function attrs(string $raw): array
    {
        $out = [];
        if (preg_match_all('/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'>]+)))?/', $raw, $m, PREG_SET_ORDER)) {
            foreach ($m as $x) {
                $out[strtolower($x[1])] = html_entity_decode($x[2] !== '' ? $x[2] : ($x[3] ?? '') . ($x[4] ?? ''), ENT_QUOTES, 'UTF-8');
            }
        }
        return $out;
    }

    private static function href(string $h): ?string
    {
        $h = trim($h);
        if ($h === '' || preg_match('/[\x00-\x1F\x7F]/', $h)) {
            return null;
        }
        if (preg_match('#^(https?://|mailto:|tel:|/|\#)#i', $h) !== 1 || preg_match('#^/[/\\\\]#', $h) === 1) {
            return null; // also no protocol-relative links like //other-site.com
        }
        return $h;
    }

    /** Plain text only (slugs, numbers, URLs in plain fields): no markup at all. */
    public static function plain($value): string
    {
        return trim(str_replace(["\r\n", "\r"], "\n", strip_tags((string) $value)));
    }
}
