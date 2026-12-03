<?php
declare(strict_types=1);

/** Site identity screen: names, logo, site icon (favicon), theme colour. */
final class AdminIdentity
{
    public static function screen(): void
    {
        $back = Admin::url('identity');
        $site = Content::site();
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            $name = Sanitize::plain($_POST['name'] ?? '');
            $nameAr = Sanitize::plain($_POST['name_ar'] ?? '');
            $short = Sanitize::plain($_POST['short'] ?? '');
            $color = strtolower(trim((string) ($_POST['theme_color'] ?? '')));
            if ($name === '' || $nameAr === '' || $short === '') {
                Admin::flash(__t('names_needed'), 'err');
                Admin::redirect($back);
            }
            if (!preg_match('/^#[0-9a-f]{6}$/', $color)) {
                Admin::flash(__t('bad_color'), 'err');
                Admin::redirect($back);
            }
            $site['brand'] = ['name' => $name, 'name_ar' => $nameAr, 'short' => $short];
            $id = Content::identity();
            $id['theme_color'] = $color;
            $logoChanged = false;
            $warn = [];
            $logoUp = $_FILES['logo'] ?? null;
            if (!empty($_POST['remove_logo'])) {
                $id['logo'] = null;
                $site['assets']['logo_square'] = Brand::DEFAULT_SQUARE;
                $site['assets']['logo_wide'] = Brand::DEFAULT_WIDE;
                $logoChanged = true;
            } elseif (is_array($logoUp) && ($logoUp['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                try {
                    $r = Brand::saveLogo($logoUp);
                    $id['logo'] = $r['logo'];
                    $site['assets']['logo_square'] = $r['square'];
                    $site['assets']['logo_wide'] = $r['wide'];
                    $logoChanged = true;
                } catch (RuntimeException $e) {
                    $warn[] = __t('logo') . ': ' . __t('up_' . $e->getMessage());
                }
            }
            $icoUp = $_FILES['favicon'] ?? null;
            if (!empty($_POST['remove_favicon'])) {
                $id['favicon'] = null;
            } elseif (is_array($icoUp) && ($icoUp['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                try {
                    $id['favicon'] = Brand::saveIcon($icoUp);
                } catch (RuntimeException $e) {
                    $warn[] = __t('site_icon') . ': ' . __t('up_' . $e->getMessage());
                }
            }
            $site['identity'] = $id;
            Store::write('site.json', $site, 'Edited site identity');
            if ($logoChanged) {
                foreach (Content::projects(true) as $raw) {
                    Cards::forProject($raw);
                }
                foreach (Content::pages(true) as $raw) {
                    Cards::forPage($raw);
                }
            }
            foreach ($warn as $w) {
                Admin::flash($w, 'err');
            }
            if (!$warn) {
                Admin::flash(__t('saved_live'));
            }
            Admin::redirect($back);
        }
        $b = $site['brand'] ?? [];
        Admin::render('identity', ['brand' => $b + ['name' => '', 'name_ar' => '', 'short' => ''], 'id' => Content::identity(), 'gd' => Cards::available()], __t('nav_identity'));
    }
}
