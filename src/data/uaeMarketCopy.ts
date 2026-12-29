/**
 * Words on the UAE market page, in English and Arabic (29 Dec 2026). One layout
 * (src/components/uae/UaeMarketPage.astro) renders both:
 *   English  /web-design-company-dubai-uae/
 *   Arabic   /ar/web-design-company-dubai-uae/   (right to left, linked both ways with hreflang)
 *
 * The Arabic text is a translation of the English page and must keep its honesty rules: no UAE
 * client, office or deployment is claimed, delivery and communication are in English, Arabic
 * content needs a qualified Arabic specialist, and integrations are validated before they are
 * promised. Have a native Arabic speaker review any change to the Arabic text.
 */
export type UaeLocale = 'en' | 'ar';

export const UAE_PATHS: Record<UaeLocale, string> = {
  en: '/web-design-company-dubai-uae/',
  ar: '/ar/web-design-company-dubai-uae/',
};

interface Link { label: string; href: string }

export interface UaeCopy {
  lang: UaeLocale;
  dir: 'ltr' | 'rtl';
  title: string;
  description: string;
  introduction: string;
  schemaName: string;
  schemaDescription: string;
  areaName: string;
  breadcrumbLabel: string;
  breadcrumbs: { name: string; href: string }[];
  arrow: string;
  newTab: string;
  pill: string;
  h1: [string, string];
  ctaScope: string;
  ctaCall: string;
  switchLink: Link & { lang: UaeLocale; text: string };
  englishNote?: string;
  trust: [string, string][];
  tagCurrency: string;
  sampleNote: string;
  platformsLabel: string;
  capEyebrow: string;
  capTitle: string;
  capSub: string;
  capMore: string;
  capabilities: { title: string; href: string; text: string; image: 'commerce' | 'systems' | 'bilingual' | 'integrations'; span: string }[];
  prodEyebrow: string;
  prodTitle: string;
  prodSub: string;
  /** Sector fit per product slug; `title` replaces the product's English name. */
  sectorFit: Record<string, { sector: string; fit: string; title?: string }>;
  prodStackLabel: (title: string) => string;
  prodShotAlt: (title: string) => string;
  prodSee: (title: string) => string;
  workEyebrow: string;
  workTitle: string;
  workingFacts: { icon: 'clock' | 'coins' | 'lang' | 'lock'; title: string; text: string; href?: string; linkLabel?: string }[];
  steps: [string, string][];
  principles: { title: string; text: string }[];
  relEyebrow: string;
  relTitle: string;
  relSub: string;
  relProjects: { href: string; name: string; meta: string; alt: string }[];
  relLinks: Link[];
  legalEyebrow: string;
  legalTitle: string;
  finaleEyebrow: string;
  finaleTitle: string;
  finaleSub: string;
  whatsapp: string;
  tinyAudit: string;
  tinyAccessibility: string;
  tinyFrom: string;
  tinyLinks: Link[];
}

export const UAE_COPY: Record<UaeLocale, UaeCopy> = {
  en: {
    lang: 'en',
    dir: 'ltr',
    title: 'Ecommerce & Business-System Implementation for UAE | eLan Technology',
    description: 'Shopify, Medusa.js, Zoho Commerce and custom CRM/ERP implementation for UAE businesses. India-based delivery with scoped Arabic/English interfaces and integrations.',
    introduction: 'Build a storefront and business workflows that work together. Our Nagpur studio delivers remotely, with Arabic/English scope, integrations, approvals and support agreed before development.',
    schemaName: 'Web Design & Development Services for United Arab Emirates',
    schemaDescription: "Web design, development, ecommerce and accessibility services for United Arab Emirates businesses, delivered remotely from eLan Technology's India studio.",
    areaName: 'United Arab Emirates',
    breadcrumbLabel: 'Breadcrumb',
    breadcrumbs: [
      { name: 'Home', href: '/' },
      { name: 'International', href: '/services/' },
      { name: 'United Arab Emirates', href: UAE_PATHS.en },
    ],
    arrow: '→',
    newTab: ' (opens in a new tab)',
    pill: 'Serving United Arab Emirates businesses',
    h1: ['Ecommerce & business-system implementation ', 'for UAE businesses'],
    ctaScope: 'Scope my UAE project',
    ctaCall: 'Book a call',
    switchLink: { lang: 'ar', href: UAE_PATHS.ar, label: 'اقرأ هذه الصفحة بالعربية', text: 'Arabic version of this page' },
    trust: [['24+', 'years in business'], ['500+', 'clients'], ['1,500+', 'projects delivered'], ['1.5 h', 'time difference']],
    tagCurrency: 'Quoted in AED or USD',
    sampleNote: 'Product screens are designed mock-ups with sample data.',
    platformsLabel: 'Platforms and technology we implement',
    capEyebrow: 'India-based implementation · UAE business requirements',
    capTitle: 'Connect your storefront, content and business workflows.',
    capSub: 'Work remotely with our Nagpur studio. Start with the systems you operate, the languages your customers use and the outcomes your team needs.',
    capMore: 'Explore the service',
    capabilities: [
      { title: 'Ecommerce that fits the operation', href: '/services/ecommerce/', text: 'Shopify, Medusa.js or Zoho Commerce implementation and customisation, selected around catalogue complexity, checkout requirements, subscriptions and the team maintaining the store.', image: 'commerce', span: 'lg:col-span-7' },
      { title: 'Business systems that connect the work', href: '/services/custom-crm-erp-solutions/', text: 'Custom CRM and ERP workflows, ERPNext customisation and scoped integrations for enquiries, approvals, stock and reporting. Discovery establishes which existing systems should remain.', image: 'systems', span: 'lg:col-span-5' },
      { title: 'Content across languages and channels', href: '/services/headless-cms-development/', text: 'Payload CMS or Directus for structured content and publishing permissions. English and Arabic content architecture, language switching and right-to-left interfaces can be separately scoped.', image: 'bilingual', span: 'lg:col-span-5' },
      { title: 'Integrations, validated first', href: '/services/integrations/', text: 'Payment gateways, shipping, accounting and CRM connections are confirmed with each provider before a feature is promised.', image: 'integrations', span: 'lg:col-span-7' },
    ],
    prodEyebrow: 'Ready-built foundations',
    prodTitle: 'Products that fit UAE sectors',
    prodSub: 'Each product is a working foundation that we adapt to the client, so a project starts from tested software and not from a blank page. They were built for Indian businesses first. UAE requirements such as Arabic, VAT, local payment providers, insurer products and sector rules are scoped for each implementation.',
    sectorFit: {
      'insurance-agency-management-portal': { sector: 'Insurance agencies and brokers', fit: 'Policies, renewals, quotations, commissions, sub-agents and customer family records in one system.' },
      'real-estate-portal': { sector: 'Property agencies and developers', fit: 'Listings, advanced search, agent dashboards, maps and lead capture on a portal you control.' },
      'resort-management-system': { sector: 'Hotels, resorts and holiday homes', fit: 'Online room booking, an occupancy dashboard, billing, and staff and housekeeping scheduling.' },
      'medical-conference-portal': { sector: 'Medical and professional conferences', fit: 'Delegate registration, abstract submission, speakers, schedules and certificates for conference organisers.' },
      'ima-society-portal': { sector: 'Membership associations and professional societies', fit: 'Memberships and renewals, events with online registration, documents and fee payments.' },
      'project-management-system': { sector: 'Agencies and service firms', fit: 'Clients, projects, tasks, billing, enquiries and renewal reminders in one workspace.' },
      'elan-central-cms': { sector: 'Marketing and content teams', fit: 'Edit pages, posts and images in one dashboard, and publish fast static pages to your own hosting.' },
    },
    prodStackLabel: (title) => `${title} technology`,
    prodShotAlt: (title) => `${title} screen with sample data`,
    prodSee: (title) => `See the ${title}`,
    workEyebrow: 'Working with a UAE team',
    workTitle: 'What a UAE business can expect from us',
    workingFacts: [
      { icon: 'clock', title: 'Working hours', text: 'UAE time is 1.5 hours behind India, so most of the working day overlaps. Meeting windows and response times are agreed at kickoff.' },
      { icon: 'coins', title: 'Quoting currency', text: 'Proposals can be quoted in AED or USD. The proposal names the currency, what is included and any recurring charges.' },
      { icon: 'lang', title: 'Languages', text: 'Delivery is in English. Arabic content and right-to-left interfaces are scoped separately and reviewed by a qualified Arabic specialist.' },
      { icon: 'lock', title: 'Confidentiality', text: 'We can review a mutual NDA before sensitive project details are shared. Work delivered under NDA is not named or shown.', href: '/nda-confidentiality-policy/', linkLabel: 'NDA and confidentiality policy' },
    ],
    steps: [
      ['Discovery call', 'Your systems, languages, markets and the outcome your team needs.'],
      ['Written scope', 'A proposal that separates implementation, licences, hosting and support.'],
      ['Staged demos', 'Working software at agreed checkpoints, in your time zone.'],
      ['Acceptance and handover', 'Tests you sign off, source code, access and documentation.'],
    ],
    principles: [
      { title: 'Arabic / English: implementation is not translation', text: 'Agree the language coverage of pages, product data, forms, transactional messages and search metadata. We can implement RTL layouts and language switching; a qualified Arabic specialist must supply or approve translation, terminology and cultural review. Arabic-language support staffing is not assumed.' },
      { title: 'Integrations: validate before promising', text: 'Confirm payment-gateway eligibility, merchant onboarding, API access, shipping coverage, inventory sync, tax configuration and accounting or CRM interfaces before committing to a feature. Availability depends on the platform plan and provider. Tax and regulatory decisions remain with your qualified advisers.' },
      { title: 'Remote delivery with written checkpoints', text: 'Agree meeting windows, approval owners, staged demonstrations and acceptance tests at kickoff. Delivery dates depend on signed scope, content readiness and third-party access, not a blanket turnaround promise.' },
      { title: 'A proposal that separates the costs', text: 'Separate implementation, localisation, hosting, licences, API charges, maintenance and upgrades. Confirm source-code rights, application ownership, hosting location, data access and handover against the proposal and payment terms.' },
    ],
    relEyebrow: 'Platform experience',
    relTitle: 'Relevant work, not UAE client claims',
    relSub: 'Rangresha’s Shopify storefront and Healthy Genie’s Medusa.js commerce implementation show our platform experience. These projects are not presented as UAE deployments or guarantees of results.',
    relProjects: [
      { href: 'https://healthygenie.in/', name: 'Healthy Genie', meta: 'Medusa.js commerce · meal plans and subscriptions', alt: 'Healthy Genie website home page' },
      { href: 'https://rangresha.com/', name: 'Rangresha', meta: 'Shopify storefront · handcrafted products', alt: 'Rangresha website home page' },
    ],
    relLinks: [
      { href: '/blog/ecommerce/shopify-vs-medusa-js-2026/', label: 'Compare the operating costs of Shopify and Medusa.js' },
      { href: '/blog/ecommerce/uae-ecommerce-implementation-checklist/', label: 'Read the UAE ecommerce checklist' },
      { href: '/blog/business-automation/uae-website-enquiry-crm-automation/', label: 'Plan website enquiry to CRM follow-up' },
    ],
    legalEyebrow: 'For legal, privacy and procurement teams',
    legalTitle: 'Privacy, data and compliance details',
    finaleEyebrow: 'eLan Technology · Nagpur, India · since 2002',
    finaleTitle: 'Let’s scope your UAE project.',
    finaleSub: 'Tell us what you sell, the systems you use and the languages your customers need. You get a written proposal, quoted per project, before any work starts. Initial replies are normally sent within one business day.',
    whatsapp: 'Message us on WhatsApp',
    tinyAudit: 'Website audit',
    tinyAccessibility: 'Accessibility (WCAG) audit',
    tinyFrom: '',
    tinyLinks: [
      { href: '/technologies/', label: 'Technologies we build with' },
      { href: '/products/', label: 'All products' },
      { href: '/portfolio/', label: 'Portfolio' },
    ],
  },

  ar: {
    lang: 'ar',
    dir: 'rtl',
    title: 'تنفيذ التجارة الإلكترونية وأنظمة الأعمال للشركات في الإمارات | eLan Technology',
    description: 'تنفيذ Shopify وMedusa.js وZoho Commerce وأنظمة CRM وERP مخصصة للشركات في الإمارات. فريق تنفيذ في الهند، مع واجهات عربية وإنجليزية وتكاملات يُحدَّد نطاقها كتابيًا.',
    introduction: 'ابنِ متجرًا إلكترونيًا وسير عمل لشركتك يعملان معًا. يعمل استوديونا في ناغبور عن بُعد، ونتفق معك على نطاق اللغتين العربية والإنجليزية والتكاملات والموافقات والدعم قبل بدء التطوير.',
    schemaName: 'خدمات تصميم وتطوير المواقع للشركات في الإمارات العربية المتحدة',
    schemaDescription: 'خدمات تصميم المواقع وتطويرها والتجارة الإلكترونية وإمكانية الوصول للشركات في الإمارات العربية المتحدة، يقدّمها عن بُعد استوديو eLan Technology في الهند.',
    areaName: 'United Arab Emirates',
    breadcrumbLabel: 'مسار التنقل',
    breadcrumbs: [
      { name: 'الرئيسية', href: '/' },
      { name: 'الخدمات الدولية', href: '/services/' },
      { name: 'الإمارات العربية المتحدة', href: UAE_PATHS.ar },
    ],
    arrow: '←',
    newTab: ' (يفتح في علامة تبويب جديدة)',
    pill: 'نخدم الشركات في الإمارات العربية المتحدة',
    h1: ['تنفيذ التجارة الإلكترونية وأنظمة الأعمال ', 'للشركات في الإمارات'],
    ctaScope: 'حدّد نطاق مشروعك في الإمارات',
    ctaCall: 'احجز مكالمة',
    switchLink: { lang: 'en', href: UAE_PATHS.en, label: 'Read this page in English', text: 'النسخة الإنجليزية من هذه الصفحة' },
    englishNote: 'نعمل ونتواصل باللغة الإنجليزية. صفحات الخدمات والنماذج المرتبطة من هذه الصفحة باللغة الإنجليزية.',
    trust: [['24+', 'عامًا من العمل'], ['500+', 'عميل'], ['1,500+', 'مشروع منجز'], ['1.5', 'ساعة فرق في التوقيت']],
    tagCurrency: 'الأسعار بالدرهم الإماراتي أو الدولار الأمريكي',
    sampleNote: 'شاشات المنتجات نماذج تصميم ببيانات تجريبية.',
    platformsLabel: 'المنصات والتقنيات التي ننفذها',
    capEyebrow: 'تنفيذ من الهند · متطلبات الأعمال في الإمارات',
    capTitle: 'اربط متجرك ومحتواك وسير عمل شركتك.',
    capSub: 'اعمل عن بُعد مع استوديونا في ناغبور. نبدأ من الأنظمة التي تستخدمها، واللغات التي يتحدث بها عملاؤك، والنتائج التي يحتاجها فريقك.',
    capMore: 'استكشف الخدمة',
    capabilities: [
      { title: 'تجارة إلكترونية تناسب طريقة عملك', href: '/services/ecommerce/', text: 'تنفيذ Shopify أو Medusa.js أو Zoho Commerce وتخصيصها، ونختار المنصة بحسب تعقيد الكتالوج ومتطلبات الدفع والاشتراكات والفريق الذي سيدير المتجر.', image: 'commerce', span: 'lg:col-span-7' },
      { title: 'أنظمة أعمال تربط أجزاء العمل', href: '/services/custom-crm-erp-solutions/', text: 'سير عمل CRM وERP مخصص، وتخصيص ERPNext، وتكاملات محددة النطاق للاستفسارات والموافقات والمخزون والتقارير. نحدد في مرحلة الاستكشاف الأنظمة الحالية التي ينبغي الإبقاء عليها.', image: 'systems', span: 'lg:col-span-5' },
      { title: 'محتوى بأكثر من لغة وعبر عدة قنوات', href: '/services/headless-cms-development/', text: 'Payload CMS أو Directus لمحتوى منظّم وصلاحيات نشر. يمكن تحديد نطاق بنية المحتوى بالعربية والإنجليزية، والتبديل بين اللغتين، والواجهات من اليمين إلى اليسار بشكل منفصل.', image: 'bilingual', span: 'lg:col-span-5' },
      { title: 'تكاملات نتحقق منها أولًا', href: '/services/integrations/', text: 'نؤكد بوابات الدفع والشحن والمحاسبة وربط أنظمة CRM مع كل مزوّد قبل أن نعد بأي ميزة.', image: 'integrations', span: 'lg:col-span-7' },
    ],
    prodEyebrow: 'أسس جاهزة',
    prodTitle: 'منتجات تناسب قطاعات الأعمال في الإمارات',
    prodSub: 'كل منتج أساس عملي نكيّفه لكل عميل، فيبدأ المشروع من برنامج مُختبر لا من صفحة فارغة. بُنيت هذه المنتجات أولًا للشركات في الهند، ويُحدَّد في كل تنفيذ نطاق متطلبات الإمارات، مثل اللغة العربية وضريبة القيمة المضافة ومزوّدي الدفع المحليين ومنتجات شركات التأمين وأنظمة كل قطاع.',
    sectorFit: {
      'insurance-agency-management-portal': { title: 'بوابة إدارة وكالات التأمين', sector: 'وكالات التأمين والوسطاء', fit: 'الوثائق والتجديدات وعروض الأسعار والعمولات والوكلاء الفرعيون وسجلات عائلات العملاء في نظام واحد.' },
      'real-estate-portal': { title: 'بوابة العقارات', sector: 'الوكالات العقارية والمطورون', fit: 'قوائم العقارات والبحث المتقدم ولوحات تحكم الوكلاء والخرائط واستقبال العملاء المحتملين في بوابة تملكها أنت.' },
      'resort-management-system': { title: 'بوابة إدارة المنتجعات', sector: 'الفنادق والمنتجعات وبيوت العطلات', fit: 'حجز الغرف عبر الإنترنت ولوحة إشغال والفوترة وجدولة الموظفين والتدبير المنزلي.' },
      'medical-conference-portal': { title: 'بوابة المؤتمرات الطبية', sector: 'المؤتمرات الطبية والمهنية', fit: 'تسجيل المشاركين وتقديم الملخصات العلمية والمتحدثون والجداول والشهادات لمنظمي المؤتمرات.' },
      'ima-society-portal': { title: 'بوابة الجمعيات المهنية', sector: 'جمعيات العضوية والجمعيات المهنية', fit: 'العضويات وتجديدها والفعاليات مع التسجيل عبر الإنترنت والمستندات ودفع الرسوم.' },
      'project-management-system': { title: 'نظام إدارة المشاريع', sector: 'الوكالات وشركات الخدمات', fit: 'العملاء والمشاريع والمهام والفوترة والاستفسارات وتذكيرات التجديد في مساحة عمل واحدة.' },
      'elan-central-cms': { title: 'نظام eLan Central لإدارة المحتوى', sector: 'فرق التسويق والمحتوى', fit: 'حرّر الصفحات والمقالات والصور من لوحة تحكم واحدة، وانشر صفحات ثابتة سريعة على استضافتك الخاصة.' },
    },
    prodStackLabel: (title) => `تقنيات ${title}`,
    prodShotAlt: (title) => `شاشة ${title} ببيانات تجريبية`,
    prodSee: (title) => `تعرّف على ${title}`,
    workEyebrow: 'العمل مع فريق في الإمارات',
    workTitle: 'ما الذي يمكن أن تتوقعه شركتك في الإمارات منا',
    workingFacts: [
      { icon: 'clock', title: 'ساعات العمل', text: 'توقيت الإمارات متأخر ساعة ونصف عن الهند، لذا يتداخل معظم يوم العمل. نتفق على أوقات الاجتماعات ومدة الرد عند بدء المشروع.' },
      { icon: 'coins', title: 'عملة التسعير', text: 'يمكن تقديم العروض بالدرهم الإماراتي أو الدولار الأمريكي. يحدد العرض العملة وما يشمله وأي رسوم متكررة.' },
      { icon: 'lang', title: 'اللغات', text: 'نعمل ونتواصل باللغة الإنجليزية. يُحدَّد نطاق المحتوى العربي والواجهات من اليمين إلى اليسار بشكل منفصل، ويراجعها مختص مؤهل في اللغة العربية.' },
      { icon: 'lock', title: 'السرية', text: 'يمكننا مراجعة اتفاقية عدم إفصاح متبادلة قبل مشاركة تفاصيل المشروع الحساسة. لا نذكر الأعمال المنجزة بموجب اتفاقية عدم إفصاح ولا نعرضها.', href: '/nda-confidentiality-policy/', linkLabel: 'سياسة عدم الإفصاح والسرية (بالإنجليزية)' },
    ],
    steps: [
      ['مكالمة استكشافية', 'أنظمتك ولغاتك وأسواقك والنتيجة التي يحتاجها فريقك.'],
      ['نطاق مكتوب', 'عرض يفصل بين التنفيذ والتراخيص والاستضافة والدعم.'],
      ['عروض تجريبية على مراحل', 'برنامج يعمل في نقاط مراجعة متفق عليها، وبحسب توقيتك.'],
      ['القبول والتسليم', 'اختبارات توافق عليها، والشيفرة المصدرية، وصلاحيات الوصول، والتوثيق.'],
    ],
    principles: [
      { title: 'العربية والإنجليزية: التنفيذ ليس ترجمة', text: 'اتفقوا على التغطية اللغوية للصفحات وبيانات المنتجات والنماذج والرسائل التلقائية وبيانات البحث الوصفية. يمكننا تنفيذ التصاميم من اليمين إلى اليسار والتبديل بين اللغتين، لكن يجب أن يقدّم مختص مؤهل في اللغة العربية الترجمة والمصطلحات والمراجعة الثقافية أو يعتمدها. لا نفترض توفر فريق دعم باللغة العربية.' },
      { title: 'التكاملات: تحقّق قبل أن تعد', text: 'تأكّد من أهلية بوابة الدفع وتسجيل التاجر والوصول إلى واجهات البرمجة وتغطية الشحن ومزامنة المخزون وإعدادات الضريبة وواجهات المحاسبة أو CRM قبل الالتزام بأي ميزة. يعتمد التوفر على خطة المنصة والمزوّد. وتبقى قرارات الضريبة والتنظيم من اختصاص مستشاريك المؤهلين.' },
      { title: 'تنفيذ عن بُعد بنقاط مراجعة مكتوبة', text: 'اتفقوا عند البدء على أوقات الاجتماعات والمسؤولين عن الموافقات والعروض التجريبية المرحلية واختبارات القبول. تعتمد مواعيد التسليم على النطاق الموقّع وجاهزية المحتوى ووصول الأطراف الخارجية، لا على وعد عام بمدة محددة.' },
      { title: 'عرض يفصل بين التكاليف', text: 'افصل بين التنفيذ والتعريب والاستضافة والتراخيص ورسوم واجهات البرمجة والصيانة والترقيات. وتحقّق من حقوق الشيفرة المصدرية وملكية التطبيق وموقع الاستضافة والوصول إلى البيانات والتسليم مقارنة بالعرض وشروط الدفع.' },
    ],
    relEyebrow: 'خبرة في المنصات',
    relTitle: 'أعمال ذات صلة، لا ادعاءات بعملاء في الإمارات',
    relSub: 'يُظهر متجر Rangresha على Shopify وتنفيذ Healthy Genie للتجارة الإلكترونية على Medusa.js خبرتنا في هذه المنصات. لا نقدّم هذين المشروعين على أنهما نُفّذا في الإمارات، ولا على أنهما ضمان لأي نتائج.',
    relProjects: [
      { href: 'https://healthygenie.in/', name: 'Healthy Genie', meta: 'تجارة إلكترونية على Medusa.js · خطط وجبات واشتراكات', alt: 'الصفحة الرئيسية لموقع Healthy Genie' },
      { href: 'https://rangresha.com/', name: 'Rangresha', meta: 'متجر على Shopify · منتجات مصنوعة يدويًا', alt: 'الصفحة الرئيسية لموقع Rangresha' },
    ],
    relLinks: [
      { href: '/blog/ecommerce/shopify-vs-medusa-js-2026/', label: 'قارن تكاليف التشغيل بين Shopify وMedusa.js (بالإنجليزية)' },
      { href: '/blog/ecommerce/uae-ecommerce-implementation-checklist/', label: 'اقرأ قائمة التحقق للتجارة الإلكترونية في الإمارات (بالإنجليزية)' },
      { href: '/blog/business-automation/uae-website-enquiry-crm-automation/', label: 'خطّط لمتابعة استفسارات الموقع في نظام CRM (بالإنجليزية)' },
    ],
    legalEyebrow: 'لفرق الشؤون القانونية والخصوصية والمشتريات',
    legalTitle: 'تفاصيل الخصوصية والبيانات والامتثال',
    finaleEyebrow: 'eLan Technology · ناغبور، الهند · منذ 2002',
    finaleTitle: 'لنحدد نطاق مشروعك في الإمارات.',
    finaleSub: 'أخبرنا بما تبيعه والأنظمة التي تستخدمها واللغات التي يحتاجها عملاؤك. ستحصل على عرض مكتوب بسعر خاص بمشروعك قبل بدء أي عمل. نرسل الرد الأول عادةً خلال يوم عمل واحد.',
    whatsapp: 'راسلنا على واتساب',
    tinyAudit: 'تدقيق الموقع',
    tinyAccessibility: 'تدقيق إمكانية الوصول (WCAG)',
    tinyFrom: 'يبدأ من',
    tinyLinks: [
      { href: '/technologies/', label: 'التقنيات التي نستخدمها' },
      { href: '/products/', label: 'كل المنتجات' },
      { href: '/portfolio/', label: 'أعمالنا' },
    ],
  },
};

/** Arabic text for the parts the English page takes from shared components. */
export const UAE_AR_EXTRA = {
  pricing: {
    eyebrow: 'الأسعار في الإمارات',
    title: 'نسعّر كل مشروع بحسب نطاقه',
    text: 'بعد جلسة استكشاف قصيرة نرسل إليك نطاقًا مكتوبًا وعرض سعر بالدرهم الإماراتي، مع تفصيل المخرجات والمراحل والتكاليف. تُذكر الضرائب ورسوم بوابات الدفع في الفاتورة عند انطباقها.',
    quote: 'اطلب عرض سعر',
    support: 'لمتاجر الإمارات، يمكننا تحديد نطاق اختبار صفحات الدفع بالعربية والإنجليزية، بما في ذلك التنقل من اليمين إلى اليسار ورسائل الأخطاء، بمشاركة مراجع للغة العربية.',
    supportLink: 'استكشف تطوير صفحات دفع سهلة الوصول (بالإنجليزية)',
    auditTitle: 'تدقيق الموقع',
    auditText: 'نتائج مرتبة حسب الأولوية لنطاق واحد.',
    auditCta: 'احجز تدقيقًا',
    a11yTitle: 'فحص سريع لإمكانية الوصول',
    a11yText: 'الصفحة الرئيسية ورحلة استخدام واحدة. يبدأ التدقيق الكامل من',
    a11yCta: 'اطّلع على أسعار إمكانية الوصول',
    booking: 'هل تريد حجز موعد البدء بدفعة مقدمة؟',
    bookingLink: 'ادفع دفعة الحجز من الصفحة الإنجليزية',
  },
  faqTitle: 'الأسئلة الشائعة - الإمارات العربية المتحدة',
  faqSub: 'أسئلة شائعة من الشركات في الإمارات حول إسناد تصميم المواقع وتطويرها إلى فريق في الهند.',
  faq: [
    { question: 'ما فرق التوقيت بين الهند والإمارات؟', answer: 'توقيت الخليج في الإمارات متأخر ساعة ونصف عن توقيت الهند. يتيح ذلك تداخلًا كبيرًا في ساعات العمل، ومع ذلك نتفق على أوقات الاجتماعات وتغطية الردود لكل مشروع.' },
    { question: 'هل يمكنكم بناء مواقع ثنائية اللغة بالعربية والإنجليزية؟', answer: 'نعم. يمكننا تحديد نطاق التصميم من اليمين إلى اليسار والخطوط العربية والتبديل بين اللغتين والبيانات الوصفية المنفصلة. ويجب أن يقدّم مختص مؤهل في اللغة العربية الترجمة والمراجعة الثقافية أو يعتمدها.' },
    { question: 'كيف يُسعَّر مشروع موقع إلكتروني في الإمارات؟', answer: 'يعتمد السعر على المحتوى والتعريب والتكاملات والاختبار والاستضافة والدعم. ويحدد العرض العملة المتفق عليها وما يشمله والرسوم المتكررة.' },
    { question: 'هل يمكنكم العمل عن بُعد مع الشركات في جميع أنحاء الإمارات؟', answer: 'نعم. يمكننا تنفيذ العمل عن بُعد من ناغبور للشركات في دبي وأبوظبي والشارقة وعجمان وغيرها من الإمارات، بحسب متطلبات المشروع في اللغة والمشتريات والتنظيم والتواصل.' },
    { question: 'هل يمكنكم بناء متاجر إلكترونية للشركات في الإمارات؟', answer: 'نعم. نؤكد في مرحلة الاستكشاف العملة ولغات الكتالوج ومزوّدي الدفع ومنطق الضريبة وتكاملات التوصيل. وتبقى موافقة المزوّدين والإعدادات التنظيمية من مسؤولية التاجر ومستشاريه.' },
    { question: 'كيف يتم التعاون عن بُعد مع الإمارات؟', answer: 'فرق التوقيت الصغير يتيح تداخلًا كبيرًا في ساعات العمل. نتفق عند البدء على عدد الاجتماعات وأوقات الرد والأدوات والمسؤولين عن الموافقات.' },
  ],
  legal: 'التفاصيل الكاملة متاحة باللغة الإنجليزية: كيف نتعامل مع البيانات الشخصية، وأين تُستضاف، والقوانين التي قد تنطبق على مشروعك في الإمارات. وينبغي أن يؤكد مستشارك القانوني مدى انطباقها.',
  legalLink: 'اقرأ تفاصيل الخصوصية والامتثال (بالإنجليزية)',
};
