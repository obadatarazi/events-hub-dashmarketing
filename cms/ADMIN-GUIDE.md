# EVENTS HUB admin guide / دليل لوحة التحكم

English first, Arabic below. / الإنجليزية أولاً ثم العربية.

---

## English

### What this is
The site now runs on PHP with its content stored in small files. You edit the text, pages, projects, images and contact details in the admin panel, and the change is live as soon as you press Save. No build, no zip, no upload.

Admin address: `https://dashmarketing.us/events/admin/`

### First time (set up the admin)
1. Upload the package (see "Install" below).
2. Open `https://dashmarketing.us/events/admin/`.
3. In Hostinger File Manager open `events/_app/setup.key` and copy the code inside.
4. Paste it into the setup page, enter your email, choose your password (12+ characters, letters and digits, not a common word), press Create admin. You log in with that email and password.
5. The setup page works once only. The key file is deleted automatically.

### Every day
| I want to | Go to |
| --- | --- |
| Change the site name, logo, site icon (favicon), browser colour | Appearance, Site identity |
| Change phone, WhatsApp, email, offices, social links | Settings, General and contact |
| Change a text on the home page, header, footer, buttons | Appearance, Home page and texts |
| Edit a service or guide page, or add a new one | Pages |
| Add a project, change its photos or text, reorder, hide, delete | Projects |
| Upload or browse images | Images |
| Undo a change or restore a deleted page or project | History and undo |
| See every page's Google score, add the Google or Bing verification code, Google Analytics | SEO |
| Change email or password, tell search engines not to index a test copy | Settings, Account and server |

Tips
- English is on the left, Arabic on the right. Fill both.
- The menu on the left groups everything like WordPress: Projects, Pages, Images, Appearance, SEO, Settings. The open group shows its sub-pages.
- **Live preview** (button at the top of every editor, on screens 1200 px wide or more): the real page appears beside the form and updates as you type, in Arabic or English, desktop or mobile. Click any text in the preview to jump to its field. Nothing is saved until you press Save.
- Every section starts **closed**: click its title to open or close it (the arrow shows which). **Collapse all** and **Expand all** are at the top. **Cmd+S** (Mac) or **Ctrl+S** (Windows) saves the screen you are on.
- The **left menu** can shrink to icons (the button next to the logo). Your choice is remembered, and the editor and live preview get the extra room.
- Everything you click is part of the admin: dropdowns, file pickers (you can drag a picture onto them), number steppers, the colour picker, calendars, hover tips, messages in the top corner and the "leave without saving?" question. Required fields are marked in red inside the page.
- Reorder projects and pages by dragging the dotted handle. The same handle reorders rows inside a page. Every delete asks you to confirm first.
- The **Search appearance (SEO)** block on every page works like Rank Math: type a focus keyword, see the Google preview, the WhatsApp preview and a score with a checklist, for English and Arabic separately. Keep the title between 30 and 60 characters and the description between 80 and 160. You can also hide one page from search engines there (noindex).
- Text buttons: **B** bold, *I* emphasis, ↵ line break, 🔗 link, **Aa** the script-font accent word.
- Photos: choose Image, then pick one or upload a new one. JPG, PNG and WebP work; big photos are resized automatically. The share card with the logo is made for you.
- Add a project: Projects, Add a project, fill the basics, select photos, Create. It appears on the home page, in the sitemap and in the AI summary file at once. Then open it to add details.
- Hide instead of delete if you may want it back. Deleting a page or project keeps its old address working (visitors are sent to the page you pick).

### Undo and backup
Every save keeps the previous version. History and undo, open the file, press Compare to see what changed, press Restore to go back. Download a backup (zip) from the same page now and then. It contains all content and uploaded images.

### Security (what protects the site and the admin)
- **Turn on two-step sign-in** in Settings (Two-step sign-in). It asks for a 6-digit code from an authenticator app after your password. Save the 8 recovery codes it shows once; each works one time if you lose your phone.
- Choose a long password nobody can guess (12+ characters). Use it nowhere else. The admin signs you out after 2 hours without a click, and always after 12 hours.
- After 5 wrong attempts from one address (or 30 from everywhere) the sign-in is blocked for 15 minutes. Settings shows the **recent sign-in activity**: if you see something you do not recognise, change your password.
- Passwords are stored only as a hash. Pictures you upload are re-made on the server, so a disguised file can not run. Every page carries browser protections (HTTPS only, no framing, scripts only from this site, locked-down permissions).
- Extra lock: in `events/admin/.htaccess` you can allow the admin only from your own IP address (instructions are in the file).
- Keep a backup (History and undo, Download backup) and keep PHP updated in Hostinger (hPanel, PHP Configuration).
- If the site ever misbehaves because of the protection rules, the emergency switch is `"csp_off": true` in `config.json` inside the data folder.

### Forgot the password
1. In File Manager open the data folder (Settings, Server shows its path, usually `events-data` next to `public_html`) and delete `admin.json`.
2. Create a new file `events/_app/setup.key` that contains any random 20+ characters.
3. Open the admin address again and set a new password.

### Install (for the developer or the owner)
1. Build: `sh cms/tools/build-zip.sh` creates `events-hub-cms-deploy-<date>.zip`.
2. **Test first**: unzip into `public_html/events-test/`. Open `/events-test/admin/`, set up the admin, then Settings, tick "do not index" and save. Check the site and the admin there.
3. **Go live**: back up the current `public_html/events` (download it), unzip the package into `public_html/events/`, set up the admin there. Leave "do not index" unticked.
4. **Roll back**: delete the new files and upload the previous static zip (`events-hub-deploy-2026-12-03d.zip`).

Server needs: PHP 7.4 or newer (8.x recommended), GD with JPEG (WebP optional), and write permission next to `public_html` (or inside the folder; the site picks automatically and Settings shows which). Settings, Server shows what the server supports and whether the folders are writable.

### What still needs a developer
Layout, animations, new kinds of sections and code changes. Content never does.

---

## العربية

### ما هذا
الموقع يعمل الآن بـ PHP ومحتواه محفوظ في ملفات صغيرة. تعدّل النصوص والصفحات والمشاريع والصور وبيانات التواصل من لوحة التحكم، ويظهر التعديل على الموقع فور الضغط على «حفظ». بلا بناء ولا ملف zip ولا رفع.

عنوان اللوحة: `https://dashmarketing.us/events/admin/`

### أول مرة (إعداد الحساب)
1. ارفع الحزمة (انظر «التثبيت» أدناه).
2. افتح `https://dashmarketing.us/events/admin/`.
3. في مدير ملفات هوستنجر افتح `events/_app/setup.key` وانسخ الرمز الذي بداخله.
4. الصقه في صفحة الإعداد، واختر كلمة مرور (12 حرفاً فأكثر، حروف وأرقام، وليست كلمة شائعة)، ثم «إنشاء الحساب».
5. صفحة الإعداد تعمل مرة واحدة فقط، ويُحذف ملف المفتاح تلقائياً.

### الاستخدام اليومي
| أريد أن | أذهب إلى |
| --- | --- |
| أغيّر الهاتف أو واتساب أو البريد أو المكاتب أو روابط التواصل | التواصل والعلامة |
| أغيّر نصاً في الصفحة الرئيسية أو الترويسة أو التذييل أو الأزرار | الصفحة الرئيسية والنصوص |
| أعدّل صفحة خدمة أو دليل، أو أضيف صفحة جديدة | الصفحات |
| أضيف مشروعاً أو أغيّر صوره ونصه أو أرتّبه أو أخفيه أو أحذفه | المشاريع |
| أرفع صوراً أو أتصفحها | الصور |
| أتراجع عن تعديل أو أسترجع صفحة أو مشروعاً محذوفاً | السجل والتراجع |
| أرى نتيجة كل صفحة في جوجل، وأضيف رمز تحقق جوجل أو بينغ وGoogle Analytics | SEO |
| أغيّر البريد أو كلمة المرور أو أمنع فهرسة نسخة تجريبية | الإعدادات، الحساب والخادم |
| أغيّر اسم الموقع والشعار وأيقونة الموقع ولون المتصفح | المظهر، هوية الموقع |

نصائح
- القائمة على اليمين أو اليسار مقسمة مثل ووردبريس: المشاريع، الصفحات، الصور، المظهر، SEO، الإعدادات. تظهر الصفحات الفرعية للمجموعة المفتوحة.
- **المعاينة المباشرة** (زر أعلى كل محرر، على الشاشات بعرض 1200 بكسل فأكثر): تظهر الصفحة الحقيقية بجانب النموذج وتتحدث أثناء الكتابة، بالعربية أو الإنجليزية، حاسوب أو جوال. اضغط على أي نص في المعاينة للانتقال إلى حقله. لا يُحفظ شيء حتى تضغط «حفظ».
- كل قسم يبدأ **مطوياً**: اضغط على عنوانه لفتحه أو طيّه (يبيّن السهم حالته). أزرار **طي الكل** و**توسيع الكل** في الأعلى. اضغط **Cmd+S** (ماك) أو **Ctrl+S** (ويندوز) لحفظ الصفحة الحالية.
- يمكن تصغير **القائمة اليمنى** إلى أيقونات فقط (الزر بجانب الشعار). يُحفظ اختيارك، ويحصل المحرر والمعاينة المباشرة على مساحة أكبر.
- كل ما تضغط عليه جزء من لوحة الإدارة: القوائم المنسدلة واختيار الملفات (يمكنك سحب صورة إليه) وأزرار الأرقام ومنتقي الألوان والتقويم والتلميحات والرسائل في الزاوية وسؤال «المغادرة دون حفظ؟». الحقول المطلوبة تُعلَّم بالأحمر داخل الصفحة.
- أعد ترتيب المشاريع والصفحات بسحب المقبض المنقّط. المقبض نفسه يرتّب الصفوف داخل الصفحة. كل حذف يطلب تأكيداً أولاً.
- الإنجليزية على اليسار والعربية على اليمين. املأ الاثنتين.
- قسم **ظهور الصفحة في البحث (SEO)** في كل صفحة يعمل مثل Rank Math: اكتب الكلمة المفتاحية، وشاهد معاينة جوجل ومعاينة واتساب ونتيجة مع قائمة فحص، لكل لغة على حدة. اجعل العنوان بين 30 و60 حرفاً والوصف بين 80 و160. ويمكنك إخفاء صفحة واحدة عن محركات البحث (noindex).
- أزرار النص: **B** غامق، *I* تأكيد، ↵ سطر جديد، 🔗 رابط، **Aa** الكلمة بالخط الحر.
- الصور: اضغط «اختيار صورة» ثم اختر صورة أو ارفع جديدة. تُقبل JPG وPNG وWebP وتُصغَّر الكبيرة تلقائياً. بطاقة المشاركة مع الشعار تُنشأ تلقائياً.
- إضافة مشروع: المشاريع ثم «إضافة مشروع»، املأ الأساسيات واختر الصور ثم «إنشاء». يظهر فوراً في الصفحة الرئيسية وخريطة الموقع وملف الملخص للذكاء الاصطناعي. بعدها افتحه لإضافة التفاصيل.
- استخدم «إخفاء» بدل الحذف إذا قد تحتاجه. حذف صفحة أو مشروع يُبقي عنوانه القديم يعمل (يُنقل الزائر إلى الصفحة التي تختارها).

### التراجع والنسخ الاحتياطي
كل حفظ يُبقي النسخة السابقة. من «السجل والتراجع» افتح الملف، اضغط «مقارنة» لترى ما تغيّر، و«استرجاع» للعودة. نزّل نسخة احتياطية (zip) من الصفحة نفسها من وقت لآخر، فهي تحوي كل المحتوى والصور المرفوعة.

### الأمان (ما الذي يحمي الموقع ولوحة الإدارة)
- **فعّل الدخول بخطوتين** من الإعدادات (الدخول بخطوتين): يطلب رمزاً من 6 أرقام من تطبيق المصادقة بعد كلمة المرور. احفظ رموز الاسترداد الثمانية التي تظهر مرة واحدة؛ كل رمز يعمل مرة واحدة إن فقدت هاتفك.
- اختر كلمة مرور طويلة لا يخمّنها أحد (12 حرفاً فأكثر) ولا تستعملها في مكان آخر. تُخرجك لوحة الإدارة تلقائياً بعد ساعتين دون نشاط، وبعد 12 ساعة دائماً.
- بعد 5 محاولات خاطئة من عنوان واحد (أو 30 من كل العناوين) يُحظر الدخول 15 دقيقة. تعرض الإعدادات **نشاط الدخول الأخير**: إن رأيت شيئاً لا تعرفه فغيّر كلمة المرور.
- كلمات المرور تُخزَّن كبصمة فقط. الصور المرفوعة تُعاد صناعتها على الخادم فلا يمكن لملف متنكّر أن يعمل. كل صفحة تحمل حمايات المتصفح (HTTPS فقط، منع التضمين، سكربتات من هذا الموقع فقط، صلاحيات مقيّدة).
- قفل إضافي: في الملف `events/admin/.htaccess` يمكنك السماح بلوحة الإدارة من عنوان IP الخاص بك فقط (التعليمات داخل الملف).
- احتفظ بنسخة احتياطية (السجل والتراجع، تنزيل نسخة) وحدّث PHP في هوستنجر (hPanel، إعدادات PHP).
- إن تعطّل الموقع يوماً بسبب قواعد الحماية فمفتاح الطوارئ هو `"csp_off": true` في `config.json` داخل مجلد البيانات.

### نسيت كلمة المرور
1. من مدير الملفات افتح مجلد البيانات (الإعدادات ثم «الخادم» تعرض مساره، وغالباً `events-data` بجانب `public_html`) واحذف الملف `admin.json`.
2. أنشئ ملفاً جديداً `events/_app/setup.key` يحوي أي 20 حرفاً عشوائياً أو أكثر.
3. افتح عنوان اللوحة وعيّن كلمة مرور جديدة.

### التثبيت (للمطوّر أو المالك)
1. البناء: `sh cms/tools/build-zip.sh` ينشئ `events-hub-cms-deploy-<التاريخ>.zip`.
2. **جرّب أولاً**: فكّ الضغط في `public_html/events-test/`. افتح `/events-test/admin/` وأعدّ الحساب، ثم من الإعدادات فعّل «عدم الفهرسة» واحفظ. افحص الموقع واللوحة هناك.
3. **النشر**: خذ نسخة من `public_html/events` الحالي (نزّلها)، ثم فكّ الحزمة في `public_html/events/` وأعدّ الحساب. اترك «عدم الفهرسة» غير مفعّل.
4. **التراجع**: احذف الملفات الجديدة وارفع ملف zip الثابت السابق (`events-hub-deploy-2026-12-03d.zip`).

متطلبات الخادم: PHP 7.4 أو أحدث (يُفضّل 8.x)، ومكتبة GD مع JPEG (WebP اختياري)، وصلاحية الكتابة بجانب `public_html` (أو داخل المجلد؛ الموقع يختار تلقائياً والإعدادات تعرض ما اختاره). الإعدادات ثم «الخادم» تعرض ما يدعمه الخادم وهل المجلدات قابلة للكتابة.

### ما يحتاج مطوّراً
التصميم والحركات وأنواع الأقسام الجديدة وتغييرات الكود. أما المحتوى فلا.
