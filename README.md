# موقع عمرو عادل — Performance Marketer

موقع ثابت (HTML + CSS + JavaScript) لا يحتاج قاعدة بيانات ولا Node على الاستضافة.
GSAP وScrollTrigger والخطوط محلية داخل المجلد، فلا يعتمد الموقع على أي CDN.

## الهيكل
```
index.html          الصفحة الوحيدة (كل الأقسام والنصوص)
css/styles.css      التصميم
js/main.js          الحركة والتفاعل
vendor/             gsap.min.js + ScrollTrigger.min.js (v3.12.5)
fonts/              Alan Sans (woff2، أوزان 300–900، يدعم العربي واللاتيني)
assets/             الصورة، الشعار، favicon، صورة المشاركة og-image.jpg
.htaccess           ضغط وكاش وأنواع الملفات لـ Apache (Hostinger)
```

## النشر على Hostinger
1. hPanel ← Websites ← Manage ← File Manager.
2. افتح `public_html` (أو مجلد الدومين الفرعي) وامسح ملف `default.php` إن وُجد.
3. ارفع الملف المضغوط `amr-adel-portfolio-hostinger.zip` إلى `public_html` ثم Extract.
   يجب أن يظهر `index.html` مباشرة داخل `public_html` وليس داخل مجلد فرعي.
4. فعّل SSL من hPanel ← Security ← SSL، ثم احذف علامة `#` عن أسطر "force HTTPS" في `.htaccess`.
5. بعد ربط الدومين، افتح `index.html` وعدّل وسم الصورة ليكون رابطاً كاملاً:
   `<meta property="og:image" content="https://YOUR-DOMAIN/assets/og-image.jpg">`
   وأضف `<link rel="canonical" href="https://YOUR-DOMAIN/">` داخل `<head>`.
6. افتح الموقع، وجرّب على الجوال، وامسح كاش المتصفح إن ظهرت نسخة قديمة.

## التعديل
- النصوص: داخل `index.html`. كل قسم له تعليق واضح (`HERO`, `METHOD`, `FRAMEWORKS`, ...).
- بطاقات الأطر: كل إطار هو `<article class="fw-card">` ويحتوي بداخله `fw-card__detail` وهو ما يظهر في النافذة المفتوحة.
- الألوان: متغيرات `:root` أعلى `css/styles.css`.
- رقم الواتساب في زر "واتساب" هو نفس رقم الهاتف في السيرة (+967 782 044 620). غيّر الرابط `wa.me/...` إن كان رقم الواتساب مختلفاً.

## ملاحظات تقنية
- الشريط العلوي Liquid Glass: انكسار حقيقي للخلفية على Chromium (Chrome/Edge)، وعلى Safari/Firefox يرجع تلقائياً لزجاج بلور + إضاءة حواف.
- اسم الهيرو مغطّى بالبلور ويتضح تحت المؤشر (على الجوال يتحرك تلقائياً). الدائرة البيضاء تظهر في الهيرو فقط وعلى الأجهزة بالماوس.
- الموقع يحترم `prefers-reduced-motion`: يتحول إلى عرض ثابت بدون تثبيت أو حركة.
- تحت 900px يتحول التثبيت (Pin) إلى تمرير عمودي عادي، ومعرض الأطر إلى تمرير أفقي أصلي.
- الأطر التسويقية (SOSTAC, STP, 7Ps, SMART, 3C) تعريفاتها ونسبتها مأخوذة من مصادر عامة:
  SOSTAC — PR Smith (1990s)، SMART — George T. Doran (Management Review, 1981)،
  7Ps — McCarthy 1960 ثم Booms & Bitner 1981، 3C — Kenichi Ohmae، STP — Smart Insights.
