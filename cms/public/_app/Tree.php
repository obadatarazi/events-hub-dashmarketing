<?php
declare(strict_types=1);

/**
 * Generic content editor. Turns a JSON subtree (English + Arabic side by side) into form HTML, and cleans the posted result.
 * The browser side (admin.js) reads the DOM back into JSON, so repeated rows can be added, removed and reordered freely.
 */
final class Tree
{
    /** Keys whose value is the same in both languages: one input, written to both. */
    private const SHARED = ['src', 'width', 'height', 'layout', 'slug', 'slugs', 'id', 'color', 'anchor', 'count', 'suffix', 'ordered', 'shareImage', 'value_hex'];
    private const LONG = ['lede', 'text', 'intro', 'blurb', 'body', 'sub', 'description', 'html', 'statement', 'a', 'fine', 'note', 'tip', 'concern', 'whatsappText', 'alt', 'shareAlt', 'paragraphs', 'caption', 'big', 'blank', 'full', 'canvasLabel', 'fallbackAlt', 'dragHint'];
    private const LABELS = [
        'title' => ['Title', 'العنوان'], 'lede' => ['Intro text', 'النص التمهيدي'], 'eyebrow' => ['Small label above the title', 'العبارة الصغيرة فوق العنوان'],
        'text' => ['Text', 'النص'], 'sub' => ['Sub-heading', 'عنوان فرعي'], 'kicker' => ['Kicker', 'العنوان الصغير'], 'description' => ['Description', 'الوصف'],
        'alt' => ['Image description (alt)', 'وصف الصورة (alt)'], 'src' => ['Image', 'الصورة'], 'tag' => ['Tag', 'الوسم'], 'kind' => ['Caption', 'التعليق'],
        'label' => ['Label', 'التسمية'], 'value' => ['Value', 'القيمة'], 'items' => ['Items', 'العناصر'], 'paragraphs' => ['Paragraphs', 'الفقرات'],
        'intro' => ['Intro', 'مقدمة'], 'q' => ['Question', 'السؤال'], 'a' => ['Answer', 'الجواب'], 'faq' => ['Questions and answers', 'الأسئلة والأجوبة'],
        'blocks' => ['Page sections', 'أقسام الصفحة'], 'sections' => ['Extra sections', 'أقسام إضافية'], 'gallery' => ['Photo gallery', 'معرض الصور'],
        'specs' => ['Key facts', 'المعلومات الأساسية'], 'hero' => ['Top of the page', 'أعلى الصفحة'], 'cta' => ['Call to action', 'دعوة لاتخاذ إجراء'],
        'seo' => ['Search and sharing (SEO)', 'محركات البحث والمشاركة (SEO)'], 'card' => ['Card on the home page', 'البطاقة في الصفحة الرئيسية'],
        'crumbs' => ['Breadcrumb shown on the page', 'مسار التنقل الظاهر في الصفحة'], 'breadcrumbName' => ['Page name for Google breadcrumbs (not shown on the page)', 'اسم الصفحة في مسار التنقل لجوجل (لا يظهر في الصفحة)'], 'current' => ['Current page name', 'اسم الصفحة الحالية'], 'image' => ['Image', 'الصورة'],
        'related' => ['Related pages', 'صفحات ذات صلة'], 'more' => ['More work links', 'روابط أعمال أخرى'], 'slugs' => ['Projects shown', 'المشاريع المعروضة'],
        'slug' => ['Project', 'المشروع'], 'layout' => ['Size in the grid', 'الحجم في الشبكة'], 'primary' => ['Main button', 'الزر الرئيسي'],
        'whatsapp' => ['WhatsApp button', 'زر واتساب'], 'whatsappText' => ['WhatsApp message', 'رسالة واتساب'], 'whatsappHref' => ['WhatsApp link', 'رابط واتساب'],
        'script' => ['Script-font word', 'الكلمة بالخط الحر'], 'subtitle' => ['Subtitle', 'العنوان الفرعي'], 'blurb' => ['Short blurb', 'نبذة قصيرة'],
        'specsLabel' => ['Facts label (screen readers)', 'تسمية المعلومات (قارئ الشاشة)'], 'galleryLabel' => ['Gallery label (screen readers)', 'تسمية المعرض (قارئ الشاشة)'],
        'shareImage' => ['Share image (photo behind the logo)', 'صورة المشاركة (الصورة خلف الشعار)'], 'shareAlt' => ['Share image description', 'وصف صورة المشاركة'],
        'focusKeyword' => ['Focus keyword', 'الكلمة المفتاحية الرئيسية'], 'noindex' => ['Hide this page from search engines (noindex)', 'إخفاء هذه الصفحة عن محركات البحث (noindex)'],
        'ordered' => ['Numbered cards', 'بطاقات مرقمة'], 'color' => ['Colour', 'اللون'], 'dir' => ['Text direction', 'اتجاه النص'], 'subtitleDir' => ['Subtitle direction', 'اتجاه العنوان الفرعي'],
        'html' => ['Text', 'النص'], 'name' => ['Name', 'الاسم'], 'products' => ['Products', 'المنتجات'], 'concern' => ['Used for', 'يُستخدم لـ'], 'lines' => ['Product lines', 'خطوط المنتجات'],
        'id' => ['Anchor id', 'معرّف الرابط'], 'views' => ['Camera views', 'زوايا الكاميرا'], 'type' => ['Type', 'النوع'],
    ];

    /** Typed blank rows for lists that mix kinds of items. */
    public static function typedTemplates(string $key): array
    {
        if ($key === 'blocks') {
            return [
                'text' => ['type' => 'text', 'title' => '', 'paragraphs' => ['']],
                'cards' => ['type' => 'cards', 'title' => '', 'intro' => '', 'ordered' => false, 'items' => [['title' => '', 'text' => '']]],
                'projects' => ['type' => 'projects', 'title' => '', 'intro' => '', 'slugs' => []],
                'faq' => ['type' => 'faq', 'title' => '', 'items' => [['q' => '', 'a' => '']]],
            ];
        }
        if ($key === 'sections') {
            return [
                'note' => ['type' => 'note', 'html' => ''],
                'materials' => ['type' => 'materials', 'id' => 'materials', 'title' => '', 'sub' => '', 'items' => [['title' => '', 'text' => '']], 'note' => ''],
            ];
        }
        return [];
    }

    // ---- rendering -----------------------------------------------------------------------------

    /** @param array $opts ['exclude' => string[] top-level keys to skip] */
    public static function paired(string $name, $en, $ar, array $opts = []): string
    {
        $exclude = $opts['exclude'] ?? [];
        $en = is_array($en) ? array_diff_key($en, array_flip($exclude)) : $en;
        $ar = is_array($ar) ? array_diff_key($ar, array_flip($exclude)) : $ar;
        return '<div class="tree" data-name="' . e($name) . '" data-mode="paired">' . self::node($en, $ar, '', '', $en, 0) . '</div>';
    }

    public static function single(string $name, $data, array $opts = []): string
    {
        $exclude = $opts['exclude'] ?? [];
        $data = is_array($data) ? array_diff_key($data, array_flip($exclude)) : $data;
        return '<div class="tree" data-name="' . e($name) . '" data-mode="single">' . self::node($data, $data, '', '', $data, 0, true) . '</div>';
    }

    public static function label(string $key): string
    {
        if (isset(self::LABELS[$key])) {
            return self::LABELS[$key][Admin::$lang === 'ar' ? 1 : 0];
        }
        if (ctype_digit($key)) {
            return '';
        }
        $s = preg_replace('/(?<!^)[A-Z]/', ' $0', $key) ?? $key;
        return ucfirst(strtolower(str_replace(['_', '-'], ' ', $s)));
    }

    private static function isList($v): bool
    {
        return is_array($v) && ($v === [] || array_keys($v) === range(0, count($v) - 1));
    }

    private static function blank($v)
    {
        if (is_string($v)) {
            return '';
        }
        if (is_bool($v)) {
            return false;
        }
        if (is_int($v) || is_float($v)) {
            return 0;
        }
        if (self::isList($v)) {
            return [];
        }
        if (is_array($v)) {
            $o = [];
            foreach ($v as $k => $x) {
                $o[$k] = self::blank($x);
            }
            return $o;
        }
        return '';
    }

    /**
     * @param mixed $en
     * @param mixed $ar
     * @param mixed $sample structure to derive blank rows from
     */
    private static function node($en, $ar, string $key, string $parentKey, $sample, int $depth, bool $single = false): string
    {
        $ref = $en ?? $ar;
        if ($key === 'layout' && is_array($ref)) {
            $on = array_map('strval', (array) $ref);
            $h = '<div class="f f-layout" data-key="layout" data-type="layoutset"><div class="chk">';
            foreach (['full' => __t('lay_full'), 'half' => __t('lay_half'), 'third' => __t('lay_third'), 'tall' => __t('lay_tall')] as $v => $t) {
                $h .= '<label><input type="checkbox" value="' . $v . '"' . (in_array($v, $on, true) ? ' checked' : '') . '> ' . e($t) . '</label>';
            }
            return $h . '</div></div>';
        }
        if (is_array($ref) || is_array($ar)) {
            $isList = self::isList($ref) && self::isList($ar ?? []);
            if ($isList) {
                return self::listNode((array) ($en ?? []), (array) ($ar ?? []), $key, $parentKey, $sample, $depth, $single);
            }
            return self::objNode((array) ($en ?? []), (array) ($ar ?? []), $key, $parentKey, $sample, $depth, $single);
        }
        return self::leaf($en, $ar, $key, $parentKey, $single);
    }

    private static function objNode(array $en, array $ar, string $key, string $parentKey, $sample, int $depth, bool $single): string
    {
        $keys = array_values(array_unique(array_merge(array_keys($en), array_keys($ar))));
        $h = '<div class="o" data-type="obj">';
        $hasSrc = isset($en['src']) || isset($ar['src']);
        foreach ($keys as $k) {
            $k = (string) $k;
            if (($k === 'width' || $k === 'height') && $hasSrc) {
                $h .= '<input type="hidden" class="hid" data-key="' . e($k) . '" data-kind="num" value="' . (int) ($en[$k] ?? $ar[$k] ?? 0) . '">';
                continue;
            }
            $s = is_array($sample) ? ($sample[$k] ?? null) : null;
            $child = self::node($en[$k] ?? null, $ar[$k] ?? null, $k, $key, $s, $depth + 1, $single);
            $isContainer = is_array($en[$k] ?? $ar[$k] ?? null);
            if ($isContainer) {
                $h .= '<fieldset class="grp g' . min($depth, 3) . ($k === 'seo' ? ' g-seo' : '') . '" data-key="' . e($k) . '"><legend>' . e(self::label($k)) . '</legend>' . $child . '</fieldset>';
            } else {
                $h .= $child;
            }
        }
        return $h . '</div>';
    }

    private static function listNode(array $en, array $ar, string $key, string $parentKey, $sample, int $depth, bool $single): string
    {
        $typed = self::typedTemplates($key);
        $n = max(count($en), count($ar));
        $sampleRow = $sample[0] ?? $en[0] ?? $ar[0] ?? null;
        $rowsHtml = '';
        for ($i = 0; $i < $n; $i++) {
            $rowsHtml .= self::row($en[$i] ?? null, $ar[$i] ?? null, $key, $sampleRow, $depth, $single, $typed);
        }
        $tpls = '';
        if ($typed) {
            foreach ($typed as $name => $blank) {
                $tpls .= '<template data-tpl="' . e($name) . '">' . self::row($blank, $blank, $key, $blank, $depth, $single, $typed) . '</template>';
            }
        } else {
            $src = $sampleRow ?? ($key === 'specs' ? ['label' => '', 'value' => ''] : '');
            $b = self::blank($src);
            // nested lists of the blank row keep one blank item so they can add further rows
            $tpls = '<template data-tpl="">' . self::row($b, $b, $key, $src, $depth, $single, []) . '</template>';
        }
        $addLabel = __t('add');
        $btns = '';
        if ($typed) {
            foreach (array_keys($typed) as $name) {
                $btns .= '<button type="button" class="btn sm" data-act="add" data-tpl="' . e($name) . '">+ ' . e(__t('add_' . $name)) . '</button> ';
            }
        } else {
            $btns = '<button type="button" class="btn sm" data-act="add" data-tpl="">+ ' . e($addLabel) . '</button>';
        }
        $widget = '';
        if ($key === 'slugs') {
            $widget = ' data-pick="project"';
        } elseif ($key === 'related') {
            $widget = ' data-pick="page"';
        }
        return '<div class="l" data-type="list" data-key="' . e($key) . '"' . $widget . '><div class="rows">' . $rowsHtml . '</div><div class="l-add">' . $btns . '</div>' . $tpls . '</div>';
    }

    private static function row($en, $ar, string $listKey, $sample, int $depth, bool $single, array $typed): string
    {
        $type = is_array($en) ? ($en['type'] ?? '') : '';
        $title = '';
        $probe = is_array($en) ? $en : [];
        foreach (['title', 'q', 'label', 'name', 'tag', 'src'] as $t) {
            if (!empty($probe[$t]) && is_string($probe[$t])) {
                $title = trim(strip_tags($probe[$t]));
                break;
            }
        }
        if ($title === '' && is_string($en)) {
            $title = trim(strip_tags($en));
        }
        $body = self::node($en, $ar, '', $listKey, $sample, $depth + 1, $single);
        $grip = '<span class="grip" data-grip title="' . e(__t('drag_hint')) . '" aria-label="' . e(__t('drag_hint')) . '"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span>';
        $head = '<div class="row-h">' . $grip . '<span class="row-t">' . ($type !== '' ? '<i class="badge">' . e($type) . '</i> ' : '') . '<b data-summary>' . e(mb_substr($title, 0, 70)) . '</b></span>'
            . '<span class="row-c"><button type="button" class="ico del" data-act="del" title="' . e(__t('remove')) . '">✕</button></span></div>';
        $isObj = is_array($en) || is_array($ar);
        return '<div class="row' . ($isObj ? ' row-obj' : ' row-str') . '" data-type="row"' . ($type !== '' ? ' data-rowtype="' . e((string) $type) . '"' : '') . '>' . ($isObj ? $head : '<div class="row-line">' . $grip . $body . '<span class="row-c"><button type="button" class="ico del" data-act="del" title="' . e(__t('remove')) . '">✕</button></span></div>') . ($isObj ? '<div class="row-b">' . $body . '</div>' : '') . '</div>';
    }

    private static function leaf($en, $ar, string $key, string $parentKey, bool $single): string
    {
        $ref = $en ?? $ar;
        $label = $key === '' || ctype_digit($key) ? '' : '<div class="f-label">' . e(self::label($key)) . '</div>';
        if (is_bool($ref)) {
            return '<div class="f f-bool" data-key="' . e($key) . '" data-type="bool">' . '<label><input type="checkbox" data-shared' . ($ref ? ' checked' : '') . '> ' . e(self::label($key)) . '</label></div>';
        }
        if (is_int($ref) || is_float($ref)) {
            return '<div class="f f-num" data-key="' . e($key) . '" data-type="num">' . $label . '<input type="number" data-shared value="' . e((string) $ref) . '"></div>';
        }
        $shared = $single || in_array($key, self::SHARED, true) || $parentKey === 'slugs' || $parentKey === 'related' || ($key === 'slug' && $parentKey === 'more');
        $en = (string) ($en ?? '');
        $ar = (string) ($ar ?? '');
        $meter = $parentKey === 'seo' && $key === 'title' ? ' data-meter="60"' : ($parentKey === 'seo' && $key === 'description' ? ' data-meter="160"' : '');
        // widgets
        if ($key === 'src' || $key === 'shareImage') {
            $thumb = $en !== '' ? '<img src="' . e(asset($en)) . '" alt="">' : '<img alt="" hidden>';
            return '<div class="f f-img" data-key="' . e($key) . '" data-type="str">' . $label . '<div class="img-pick">' . $thumb . '<input type="text" data-shared value="' . e($en) . '" readonly><button type="button" class="btn sm" data-act="pick">' . e(__t('choose_image')) . '</button></div></div>';
        }
        if (preg_match('/^dir$|Dir$/', $key)) {
            $mk = static function (string $lang, string $val): string {
                $o = '';
                foreach (['' => '—', 'ltr' => 'LTR', 'rtl' => 'RTL'] as $v => $t) {
                    $o .= '<option value="' . $v . '"' . ($v === $val ? ' selected' : '') . '>' . $t . '</option>';
                }
                return '<select data-lang="' . $lang . '">' . $o . '</select>';
            };
            return '<div class="f f-pair" data-key="' . e($key) . '" data-type="str">' . $label . '<div class="f-cols"><div class="f-col" lang="en" dir="ltr"><span class="f-tag">EN</span>' . $mk('en', $en) . '</div><div class="f-col" lang="ar" dir="rtl"><span class="f-tag">AR</span>' . $mk('ar', $ar) . '</div></div></div>';
        }
        $blockType = $key === 'type' && in_array($en, ['text', 'cards', 'projects', 'faq', 'note', 'materials'], true);
        if ($key === 'layout' || $key === 'schema_service' || $key === 'status' || $key === 'color' || $blockType || $key === 'id' || $parentKey === 'slugs' || $parentKey === 'related' || ($key === 'slug' && $parentKey === 'more')) {
            return self::special($key, $parentKey, $en, $label);
        }
        $long = in_array($key, self::LONG, true) || in_array($parentKey, ['paragraphs'], true) || strlen($en) > 70 || strlen($ar) > 70 || strpos($en . $ar, "\n") !== false || strpos($en . $ar, '<') !== false;
        $tag = static function (string $lang, string $val) use ($long, $meter): string {
            $attrs = ' data-lang="' . $lang . '"' . $meter;
            if ($long) {
                $rows = max(2, min(9, (int) ceil(max(strlen($val), 60) / 62)));
                return '<textarea rows="' . $rows . '"' . $attrs . '>' . e($val) . '</textarea>';
            }
            return '<input type="text"' . $attrs . ' value="' . e($val) . '">';
        };
        $plainField = $parentKey === 'seo' || in_array($key, ['alt', 'shareAlt'], true);
        $bar = $long && !$plainField ? '<div class="rt"><button type="button" data-tag="b"><b>B</b></button><button type="button" data-tag="em"><i>I</i></button><button type="button" data-tag="br">↵</button><button type="button" data-tag="a">🔗</button><button type="button" data-tag="script">Aa</button></div>' : '';
        if ($shared) {
            $inner = '<div class="f-col">' . $bar . str_replace('data-lang="en"', 'data-shared', $tag('en', $en)) . '</div>';
            return '<div class="f' . ($long ? ' f-long' : '') . '" data-key="' . e($key) . '" data-type="str">' . $label . $inner . '</div>';
        }
        $cols = '<div class="f-col" lang="en" dir="ltr"><span class="f-tag">EN</span>' . $bar . $tag('en', $en) . '</div>'
            . '<div class="f-col" lang="ar" dir="rtl"><span class="f-tag">AR</span>' . $bar . $tag('ar', $ar) . '</div>';
        return '<div class="f f-pair' . ($long ? ' f-long' : '') . '" data-key="' . e($key) . '" data-type="str">' . $label . '<div class="f-cols">' . $cols . '</div></div>';
    }

    private static function special(string $key, string $parentKey, string $val, string $label): string
    {
        $dataKey = ' data-key="' . e($key) . '" data-type="' . ($key === 'layout' ? 'layoutset' : 'str') . '"';
        if ($key === 'layout') {
            $set = array_filter(array_map('trim', explode(',', $val)));
            // layout arrives as an array: joined by the caller via json; see node(): arrays hit objNode/listNode first, so this branch is for scalar fallbacks
            return '<div class="f"' . $dataKey . '>' . $label . '</div>';
        }
        if ($key === 'schema_service' || $key === 'status') {
            $choices = $key === 'status'
                ? ['accomplished' => __t('st_done'), 'proposed' => __t('st_proposed')]
                : ['' => __t('none'), 'syria' => __t('sv_syria'), 'all' => __t('sv_all')];
            $o = '';
            foreach ($choices as $v => $t) {
                $o .= '<option value="' . e($v) . '"' . ($v === $val ? ' selected' : '') . '>' . e($t) . '</option>';
            }
            return '<div class="f"' . $dataKey . '><div class="f-label">' . e($key === 'status' ? __t('status') : __t('schema_service')) . '</div><select data-shared>' . $o . '</select></div>';
        }
        if ($key === 'type' || $key === 'id') {
            return '<div class="f f-ro"' . $dataKey . '>' . $label . '<input type="text" data-shared value="' . e($val) . '" readonly></div>';
        }
        if ($key === 'dir' || $key === 'subtitleDir') {
            $o = '';
            foreach (['' => '—', 'ltr' => 'LTR', 'rtl' => 'RTL'] as $v => $t) {
                $o .= '<option value="' . $v . '"' . ($v === $val ? ' selected' : '') . '>' . $t . '</option>';
            }
            return '<div class="f"' . $dataKey . '>' . $label . '<select data-shared>' . $o . '</select></div>';
        }
        if ($key === 'color') {
            return '<div class="f"' . $dataKey . '>' . $label . '<input type="color" data-shared value="' . e(preg_match('/^#[0-9a-fA-F]{6}$/', $val) ? $val : '#888888') . '"></div>';
        }
        // slug pickers (project slug / page id)
        $isPage = $parentKey === 'related';
        $opts = $isPage ? array_keys(Content::pages()) : array_keys(Content::projects());
        $o = '<option value=""></option>';
        foreach ($opts as $v) {
            $o .= '<option value="' . e($v) . '"' . ($v === $val ? ' selected' : '') . '>' . e($v) . '</option>';
        }
        return '<div class="f"' . $dataKey . '>' . $label . '<select data-shared>' . $o . '</select></div>';
    }

    // ---- cleaning what the browser sent --------------------------------------------------------

    /** Sanitises every string in a posted subtree. Numbers and booleans stay as they are. */
    public static function clean($v, string $key = '', string $parent = '')
    {
        if (is_array($v)) {
            $o = [];
            foreach ($v as $k => $x) {
                if ($x === '' && preg_match('/^dir$|Dir$/', (string) $k)) {
                    continue; // "no direction" means the key is absent
                }
                $o[$k] = self::clean($x, (string) $k, $key);
            }
            return $o;
        }
        if (is_string($v)) {
            // used in attributes and <title>: no markup at all
            if ($parent === 'seo' || in_array($key, ['alt', 'shareAlt'], true)) {
                return Sanitize::plain($v);
            }
            if (in_array($key, ['src', 'shareImage', 'slug', 'id', 'type', 'dir', 'subtitleDir', 'color'], true)) {
                return Sanitize::plain($v);
            }
            if ($key === 'whatsappHref') {
                $u = Sanitize::plain($v);
                return preg_match('#^https://(wa\.me|api\.whatsapp\.com)/#', $u) ? $u : '';
            }
            return Sanitize::text($v, false); // keep spaces: a separator such as ", " is content
        }
        if (is_int($v) || is_float($v) || is_bool($v)) {
            return $v;
        }
        return '';
    }
}
