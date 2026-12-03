<?php
declare(strict_types=1);

/** Rank Math style checks for one page in one language. The admin JavaScript runs the same rules live while typing. */
final class SeoCheck
{
    private static function norm(string $s): string
    {
        return mb_strtolower(trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($s), ENT_QUOTES, 'UTF-8')) ?? ''));
    }

    /** Counts words in every string of a content tree, skipping the keys that are not page copy. */
    public static function words($node, array $skip = ['seo', 'cta', 'card', 'crumbs', 'src', 'alt', 'slug', 'id', 'type', 'layout', 'lang', 'dir']): int
    {
        $n = 0;
        if (is_array($node)) {
            foreach ($node as $k => $v) {
                if (!in_array((string) $k, $skip, true)) {
                    $n += self::words($v, $skip);
                }
            }
        } elseif (is_string($node)) {
            $t = self::norm($node);
            $n = $t === '' ? 0 : count(preg_split('/\s+/u', $t) ?: []);
        }
        return $n;
    }

    /**
     * @param array{title:string,description:string,keyword?:string,slug?:string,lede?:string,words?:int,image?:bool} $in
     * @return array{score:int,checks:array<int,array{k:string,s:string,n?:int}>}
     */
    public static function run(string $lang, array $in): array
    {
        $kw = self::norm((string) ($in['keyword'] ?? ''));
        $title = self::norm($in['title']);
        $desc = self::norm($in['description']);
        $tl = mb_strlen($in['title']);
        $dl = mb_strlen($in['description']);
        $c = [];
        $c[] = ['k' => 'c_title', 'n' => $tl, 's' => ($tl >= 30 && $tl <= 60) ? 'ok' : (($tl >= 15 && $tl <= 70) ? 'warn' : 'bad')];
        $c[] = ['k' => 'c_desc', 'n' => $dl, 's' => ($dl >= 80 && $dl <= 160) ? 'ok' : (($dl >= 50 && $dl <= 180) ? 'warn' : 'bad')];
        $c[] = ['k' => $kw !== '' ? 'c_kw_ok' : 'c_kw_warn', 's' => $kw !== '' ? 'ok' : 'warn'];
        if ($kw !== '') {
            $c[] = ['k' => 'c_kw_title', 's' => strpos($title, $kw) !== false ? 'ok' : 'bad'];
            $c[] = ['k' => 'c_kw_desc', 's' => strpos($desc, $kw) !== false ? 'ok' : 'bad'];
            if ($lang === 'en' && isset($in['slug']) && $in['slug'] !== '') {
                $slugKw = trim((string) preg_replace('/[^a-z0-9]+/', '-', $kw), '-');
                $inUrl = $slugKw !== '' && strpos($in['slug'], $slugKw) !== false;
                if (!$inUrl) {
                    $inUrl = true;
                    foreach (array_filter(explode('-', $slugKw)) as $w) {
                        $inUrl = $inUrl && strpos($in['slug'], $w) !== false;
                    }
                }
                $c[] = ['k' => 'c_kw_url', 's' => $inUrl ? 'ok' : 'warn'];
            }
            if (isset($in['lede'])) {
                $c[] = ['k' => 'c_kw_lede', 's' => strpos(self::norm($in['lede']), $kw) !== false ? 'ok' : 'warn'];
            }
        }
        if (isset($in['image'])) {
            $c[] = ['k' => 'c_img', 's' => $in['image'] ? 'ok' : 'warn'];
        }
        if (isset($in['words'])) {
            $w = (int) $in['words'];
            $c[] = ['k' => 'c_words', 'n' => $w, 's' => $w >= 300 ? 'ok' : ($w >= 150 ? 'warn' : 'bad')];
        }
        $pts = 0.0;
        foreach ($c as $x) {
            $pts += $x['s'] === 'ok' ? 1 : ($x['s'] === 'warn' ? 0.5 : 0);
        }
        return ['score' => (int) round($pts / max(1, count($c)) * 100), 'checks' => $c];
    }
}
