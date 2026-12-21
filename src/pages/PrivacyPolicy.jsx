import { useLocale } from '../context/LocaleContext'

const sections = {
  ar: [
    ['البيانات التي نجمعها', 'عند إرسال تقييم لمنتج، نطلب الاسم الظاهر والبريد الإلكتروني وعنوان التقييم ونصه والتقييم الرقمي. يظهر الاسم والتقييم ومحتوى المراجعة على الموقع بعد الإرسال، بينما يُحتفظ بالبريد الإلكتروني بشكل خاص ولا يُعرض للزوار.'],
    ['الزيارات والتحليلات', 'يسجل الموقع زيارة الصفحات والمنتجات، ويرسل مع الزيارة معرّفاً عشوائياً للمتصفح ومعرّف المنتج عند زيارة صفحة منتج. يستخدم الخادم تجزئة معرّف المتصفح لحساب الزيارات الفريدة، ولا يُستخدم هذا المعرّف للتعرّف على اسمك. قد تُستخدم أدوات Meta مثل Pixel لقياس الزيارات وتحسين الإعلانات وفق إعدادات Meta.'],
    ['التخزين على جهازك', 'يخزن الموقع تفضيلات اللغة والمظهر وقائمة المنتجات المفضلة في مساحة التخزين المحلية للمتصفح. يمكنك حذفها من إعدادات المتصفح.'],
    ['النشرة البريدية', 'نموذج الاشتراك الظاهر حالياً على الموقع لا يرسل عنوان البريد إلى خادم ولا ينشئ اشتراكاً فعلياً؛ تظهر رسالة تأكيد داخل الصفحة فقط.'],
    ['كيف نستخدم البيانات ونشاركها', 'نستخدم بيانات التقييمات لنشر آراء العملاء وإدارة التقييمات، وبيانات الزيارات لإعداد إحصاءات استخدام الموقع. قد تمر البيانات عبر مزودي الاستضافة والخدمات التقنية اللازمة لتشغيل الموقع. لا نبيع بياناتك الشخصية.'],
    ['الاحتفاظ والأمان', 'نحتفظ ببيانات التقييم اللازمة لإدارة الموقع، ويُحفظ البريد الإلكتروني المرتبط بالتقييم في سجل خاص ولا يظهر في التقييم المنشور. نستخدم وسائل حماية مناسبة، لكن الإرسال والتخزين عبر الإنترنت لا يضمنان أماناً مطلقاً.'],
    ['حقوقك وطلباتك', 'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، أو الاستفسار عن استخدام بياناتك، عبر قنوات التواصل المنشورة على صفحة سعدون. قد نطلب معلومات تساعدنا على التحقق من الطلب قبل تنفيذه.'],
    ['تحديث السياسة', 'قد نحدّث هذه السياسة عند تغيير الموقع أو طريقة معالجة البيانات. سننشر النسخة المحدّثة في هذه الصفحة مع تاريخ آخر تحديث.'],
  ],
  en: [
    ['Information we collect', 'When you submit a product review, we ask for a display name, email address, review title and text, and rating. Your name, rating, and review may appear publicly after submission. Your email is kept private and is not shown to visitors.'],
    ['Visits and analytics', 'The site records page and product visits. Each visit may include a random browser identifier and, on product pages, a product identifier. The server hashes the browser identifier to count unique visits; it is not used to identify you by name. Meta tools such as the Pixel may also measure visits and ad performance under Meta’s settings.'],
    ['Storage on your device', 'The site stores your language and appearance preferences and wishlist in your browser’s local storage. You can remove these items through your browser settings.'],
    ['Newsletter', 'The newsletter form currently shown on the site does not send your email address to a server or create a real subscription. It only displays an on-page confirmation.'],
    ['How we use and share information', 'We use review information to publish and manage customer reviews, and visit data to understand site usage. Information may pass through hosting and technical providers needed to operate the site. We do not sell personal information.'],
    ['Retention and security', 'We retain review information needed to operate the site. The email associated with a review is stored privately and is not included in the public review. We use reasonable safeguards, but no online transmission or storage can be guaranteed completely secure.'],
    ['Your requests', 'You may request access to, correction of, or deletion of your information, or ask questions about its use, through the contact channels published on Sadoon’s page. We may ask for information needed to verify your request.'],
    ['Policy updates', 'We may update this policy when the site or its data practices change. The updated version and its revision date will be published on this page.'],
  ],
}

export default function PrivacyPolicy() {
  const { locale } = useLocale()
  const arabic = locale === 'ar'
  const content = sections[locale] || sections.ar
  return (
    <main className="container legal-page" dir={arabic ? 'rtl' : 'ltr'}>
      <header className="legal-heading">
        <p className="legal-eyebrow">{arabic ? 'سعدون' : 'Sadoon'}</p>
        <h1>{arabic ? 'سياسة الخصوصية' : 'Privacy Policy'}</h1>
        <p>{arabic ? 'آخر تحديث: 21 ديسمبر 2026' : 'Last updated: December 21, 2026'}</p>
      </header>
      <p className="legal-intro">{arabic
        ? 'توضح هذه السياسة المعلومات التي يعالجها موقع سعدون عند تصفحك أو استخدامك لخدماته.'
        : 'This policy explains what information Sadoon’s website processes when you browse or use its services.'}</p>
      <div className="legal-sections">
        {content.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      </div>
    </main>
  )
}
