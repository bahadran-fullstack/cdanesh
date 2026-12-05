/* ==========================================================================
   کافه دانش — برنامه ۱۳ هفته‌ای محتوا (پوسته تولید تقویم اجرایی)
   - ماه ۱ (هفته ۱-۴): جذبه مخاطب هدفمند از بازار پوشاک
   - ماه ۲ (هفته ۵-۸): آموزش تخصصی و ایجاد اعتماد
   - ماه ۳ (هفته ۹-۱۳): اعتبارسنجی و تبدیل مخاطب به مشتری بالقوه
   - روز‌های انتشار: شنبه تا پنجشنبه (جمعه فقط استوری و تعامل)
   - ۳۹ ریلز + ۳۹ پست = ۷۸ آیتم = ۱۳ هفته × ۶ روز
   ========================================================================== */
import type { ContentType, ContentStatus, ContentPriority } from './types';

export const AUDIENCE_SEGMENTS = [
  'بوتیک و مغازه‌های لباس',
  'مzón و سراگرش',
  'فروشگاه لباس زنانه',
  'فروشگاه لباس مردانه',
  'فروشگاه کیف و کفش',
  'پوشاک کودک',
  'پوشاک ورزشی',
  'برندهای پوشاک',
] as const;

export const MONTHLY_THEMES: Record<number, { title: string; focus: string }> = {
  1: {
    title: 'جذبه مخاطب هدفمند از بازار پوشاک',
    focus: 'شناسایی نیازهای مغازه‌داران و برندهای پوشاک؛ معرفی کافه دانش به عنوان شریک تولید محتوا',
  },
  2: {
    title: 'آموزش تخصصی و ایجاد اعتماد',
    focus: 'مقاله‌ها و آموزش‌های کاربردی برای فروش پوشاک؛ استراتژی رسانه‌های اجتماعی برای برندهای لباس',
  },
  3: {
    title: 'اعتبارسنجی و تبدیل مخاطب به مشتری بالقوه',
    focus: 'مطالب اثبات-محور، مطالعه موردی، CTA مشاوره و تبدیل مخاطب به مشتری',
  },
} as const;

/* روزهای انتشار در هفته: شنبه(0) تا پنجشنبه(۵). جمعه(۶) فقط استوری. */
export const PUBLISH_DAYS = [0, 1, 2, 3, 4, 5];

export type ContentPlanItem = {
  week: number; // 1..13
  dayIndex: number; // 0..5 (شنبه..پنجشنبه)
  type: ContentType;
  title: string;
  subject: string;
  audience: string;
  status: ContentStatus;
  priority: ContentPriority;
  seoTitle?: string;
  metaDescription?: string;
  h1?: string;
  h2s?: string[];
  keywords?: string[];
  faq?: Array<{ q: string; a: string }>;
  internalLinks?: string[];
  cta?: string;
  reelScenario?: string;
  textOnImage?: string;
  slideStructure?: string[];
  caption?: string;
  hashtags?: string[];
  story?: string;
};

const P = 'planned' as ContentStatus;
const REEL: ContentType = 'reel';
const POST: ContentType = 'post';
const HIGH: ContentPriority = 'high';
const MEDIUM: ContentPriority = 'medium';

const faFaq = (q: string, a: string) => [{ q, a }];

const it = (o: Partial<ContentPlanItem> & {
  week: number; dayIndex: number; type: ContentType; title: string; subject: string; audience: string;
}): ContentPlanItem => ({ status: P, priority: MEDIUM, ...o });

/* ------------------------------------------------------------------ */
/*  قالب‌های تمیز فارسی به週 استاندارد (تکرار محتواه تکراری جلوگیری می‌کند) */
/* ------------------------------------------------------------------ */

const month1 = (w: number) => [
  it({ week: w, dayIndex: 0, type: POST, title: `چرا برند پوشاک نیاز به استراتژی محتوا دارد (هفته ${w})`, subject: 'معرفی اهمیت تولید محتوا برای فروش لباس', audience: 'برندهای پوشاک', priority: HIGH, seoTitle: 'استراتژی محتوا برای برند پوشاک', metaDescription: 'چرا برندهای پوشاک نیاز به تولید محتوا دارند', h1: 'استراتژی محتوا برای برند پوشاک', h2s: ['تأثیر محتوا بر فروش لباس', 'شروع تولید محتوا در مغازه لباس'], keywords: ['محتوا برای برند لباس', 'تولید محتوا پوشاک'], faq: faFaq('آیا محتوا فروش لباس را افزایش می‌دهد؟', 'بله. محتوا مفید اعتماد مشتری را می‌سازد.'), internalLinks: ['/services/content-production'], cta: 'درخواست مشاوره تولید محتوا', caption: 'برند پوشاک شما به استراتژی محتوا نیاز دارد.', hashtags: ['پوشاک', 'برندلباس', 'تولیدمحتوا'], story: 'آیا برند لباس شما استراتژی محتوا دارد؟' }),
  it({ week: w, dayIndex: 1, type: REEL, title: '۳ ایده محتوا ساده برای بوتیک لباس', subject: 'سه ایده محتوا برای تولید محتوا در بوتیک', audience: 'بوتیک و مغازه‌های لباس', priority: HIGH, reelScenario: 'نمایش ۳ ایده محتوا برای بوتیک لباس: نمایش محصول، پشت پرده، نظر مشتری', textOnImage: '۳ ایده محتوا برای بوتیک', caption: 'سه ایده محتوای ساده برای بوتیک لباس شما', hashtags: ['بوتیک', 'محتوایبوتیک', 'لباس'], story: 'سه ایده برای محتوای بوتیک — بیایید شروع کنیم' }),
  it({ week: w, dayIndex: 2, type: POST, title: '۳ خطای شایع در فروش لباس آنلاین', subject: 'خطاهای رایج فروش لباس در اینترنت و راه حل', audience: 'فروشگاه لباس زنانه و مردانه', priority: HIGH, seoTitle: 'خطاهای فروش لباس آنلاین', metaDescription: 'سه خطای شایع در فروش لباس آنلاین', h1: 'خطاهای فروش لباس آنلاین', h2s: ['تصویر ضعیف محصول', 'فقر به توضیح کد و پشتیبانی'], keywords: ['فروش لباس آنلاین', 'خطای فروش پوشاک'], faq: faFaq('چه خطایی فروش آنلاین را آسیب می‌زند؟', 'تصویر نایاب و توضیح ناکافی محصول.'), internalLinks: ['/services/e-commerce'], cta: 'بازبینی فروشگاه آنلاین', caption: 'سه خطا که فروش لباس آنلاین شما را آسیب می‌زند.', hashtags: ['فروشآنلاین', 'پوشاک'], story: '۳ خطای فروش لباس آنلاین — بررسی کنید' }),
  it({ week: w, dayIndex: 3, type: REEL, title: 'پشت پرده تولید محتوا برای مجله پوشاک', subject: 'فرآیند تولید محتوا از ایده تا انتشار', audience: 'برندهای پوشاک', priority: MEDIUM, reelScenario: 'نمایش مراحل تولید محتوا مجله پوشاک: ایده‌گذاری، تدوین، نشر', textOnImage: 'پشت پرده تولید محتوا', caption: 'چگونه کافه دانش محتوای مجله پوشاک را تولید می‌کند', hashtags: ['تولیدمحتوا', 'مجلهپوشاک', 'پشتپرده'], story: 'پشت پرده تولید محتوا مجله — یک نگاه نزدیک' }),
  it({ week: w, dayIndex: 4, type: POST, title: 'مخاطب هدفمند بازار پوشاک ایران', subject: 'چه کسی مشتری لباس است و چگونه به آن دست یابیم', audience: 'برندهای پوشاک', priority: MEDIUM, seoTitle: 'مخاطب هدف بازار پوشاک', metaDescription: 'شناسایی مخاطب هدفمند بازار پوشاک ایران', h1: 'مخاطب هدف بازار پوشاک ایران', h2s: ['چیدمان مشتری لباس', 'رفتار خرید پوشاک در ایران'], keywords: ['مخاطب هدف پوشاک', 'بازار پوشاک ایران'], faq: faFaq('مخاطب هدف بازار پوشاک کی است؟', 'زن، مرد، خانواده‌ها و بنیان‌گذاران برند.'), internalLinks: ['/services/seo'], cta: 'تحلیل مخاطب هدف', caption: 'چه کسانی لباس میخرند و چگونه به آن‌ها برسانیم؟', hashtags: ['بازارپوشاک', 'مخاطبهدف', 'فروشلباس'], story: 'مخاطب هدف بازار پوشاک ایران — چگونه به آن دست یابیم' }),
  it({ week: w, dayIndex: 5, type: REEL, title: 'سه استراتژی تعامل با مشتریان فروش پوشاک', subject: 'روش‌های اتصال به مشتریان فروشگاه لباس', audience: 'فروشگاه لباس زنانه و مردانه', priority: MEDIUM, reelScenario: 'سه روش ارتباط با مشتری فروش لباس: پاسخ سریع، پیشنهاد شخصی، برنامه وفاداری', textOnImage: 'ارتباط با مشتری فروش لباس', caption: 'سه استراتژی برای اتصال به مشتریان فروش لباس', hashtags: ['عملی', 'فروشلباس', 'مشتری'], story: 'سه روش ارتباط با مشتری فروش لباس' }),
];

const month2 = (w: number) => [
  it({ week: w, dayIndex: 0, type: POST, title: 'آموزش سئو برای فروشگاه لباس', subject: 'آموزش سئو برای فروشگاه لباس و روش بهبود رتبه', audience: 'برندهای پوشاک', priority: HIGH, seoTitle: 'آموزش سئو فروشگاه لباس', metaDescription: 'آموزش سئو برای فروشگاه لباس و روش بهبود رتبه', h1: 'آموزش سئو برای فروشگاه لباس', h2s: ['کلیدواژه برای فروش لباس', 'بهبود سئو فروشگاه لباس'], keywords: ['سئو فروش لباس', 'بازاریابی پوشاک'], faq: faFaq('آیا سئو فروش لباس را افزایش می‌دهد؟', 'بله، سئو باعث دیده شدن بیشتر فروشگاه می‌شود.'), internalLinks: ['/services/seo'], cta: 'آموزش سئو فروش لباس', caption: 'آموزش سئو برای فروشگاه لباس', hashtags: ['سئو', 'فروش لباس', 'پوشاک'], story: 'آموزش سئو برای فروشگاه لباس' }),
  it({ week: w, dayIndex: 1, type: REEL, title: 'ریلز آموزش سئو لباس', subject: 'ریلز آموزش سئو برای فروش لباس', audience: 'برندهای پوشاک', priority: HIGH, reelScenario: 'ریلز آموزش سئو لباس: کلیدواژه، تصویر، لینک', textOnImage: 'آموزش سئو لباس', caption: 'ریلز آموزش سئو لباس', hashtags: ['سئو', 'لباس', 'آموزش'], story: 'ریلز آموزش سئو لباس' }),
  it({ week: w, dayIndex: 2, type: POST, title: 'آموزش بازاریابی اینستاگرام برای فروش پوشاک', subject: 'آموزش بازاریابی اینستاگرام برای فروش پوشاک', audience: 'فروشگاه لباس زنانه و مردانه', priority: HIGH, seoTitle: 'بازاریابی اینستاگرام پوشاک', metaDescription: 'آموزش بازاریابی اینستاگرام برای فروش پوشاک', h1: 'بازاریابی اینستاگرام پوشاک', h2s: ['استراتژی اینستاگرام پوشاک', 'تولید محتوا اینستاگرام'], keywords: ['اینستاگرام پوشاک', 'بازاریابی پوشاک'], faq: faFaq('آیا اینستاگرام فروش پوشاک را افزایش می‌دهد؟', 'بله، اینستاگرام باعث فروش بیشتر پوشاک می‌شود.'), internalLinks: ['/services/content-production'], cta: 'آموزش بازاریابی اینستاگرام', caption: 'آموزش بازاریابی اینستاگرام برای فروش پوشاک', hashtags: ['اینستاگرام', 'پوشاک', 'فروش پوشاک'], story: 'آموزش بازاریابی اینستاگرام برای فروش پوشاک' }),
  it({ week: w, dayIndex: 3, type: REEL, title: 'ریlez آموزش اینستاگرام پوشاک', subject: 'ریlez آموزش اینستاگرام برای فروش پوشاک', audience: 'فروشگاه لباس زنانه و مردانه', priority: HIGH, reelScenario: 'ریlez آموزش اینستاگرام پوشاک: پست، استوری، هشتگ', textOnImage: 'آموزش اینستاگرام پوشاک', caption: 'ریlez آموزش اینستاگرام پوشاک', hashtags: ['اینستاگرام', 'پوشاک', 'آموزش'], story: 'ریlez آموزش اینستاگرام پوشاک' }),
  it({ week: w, dayIndex: 4, type: POST, title: 'آموزش تولید محتوا برای فروش لباس', subject: 'آموزش تولید محتوا برای فروش لباس', audience: 'برندهای پوشاک', priority: MEDIUM, seoTitle: 'تولید محتوا فروش لباس', metaDescription: 'آموزش تولید محتوا برای فروش لباس', h1: 'تولید محتوا فروش لباس', h2s: ['انواع محتوا فروش لباس', 'تولید محتوا'], keywords: ['تولید محتوا لباس', 'فروش لباس'], faq: faFaq('آیا تولید محتوا فروش لباس را افزایش می‌دهد؟', 'بله، تولید محتوا باعث فروش بیشتر لباس می‌شود.'), internalLinks: ['/services/content-production'], cta: 'آموزش تولید محتوا', caption: 'آموزش تولید محتوا برای فروش لباس', hashtags: ['تولید محتوا', 'فروش لباس', 'پوشاک'], story: 'آموزش تولید محتوا برای فروش لباس' }),
  it({ week: w, dayIndex: 5, type: REEL, title: 'ریlez تولید محتوا لباس', subject: 'ریlez آموزش تولید محتوا برای فروش لباس', audience: 'برندهای پوشاک', priority: MEDIUM, reelScenario: 'ریlez تولید محتوا لباس: ایده، تدوین، نشر', textOnImage: 'تولید محتوا لباس', caption: 'ریlez تولید محتوا لباس', hashtags: ['تولید محتوا', 'لباس', 'آموزش'], story: 'ریlez تولید محتوا لباس' }),
];

const month3 = (w: number) => [
  it({ week: w, dayIndex: 0, type: POST, title: 'مطالعه موردی فروش پوشاک', subject: 'مطالعه موردی فروش پوشاک و استراتژی تبدیل مشتری', audience: 'برندهای پوشاک', priority: HIGH, seoTitle: 'مطالعه موردی فروش پوشاک', metaDescription: 'مطالعه موردی فروش پوشاک و استراتژی تبدیل مشتری', h1: 'مطالعه موردی فروش پوشاک', h2s: ['موردی فروش پوشاک', 'تبدیل مشتری'], keywords: ['فروش پوشاک', 'مطالعه موردی'], faq: faFaq('آیا مطالعه موردی فروش پوشاک مفید است؟', 'بله، مطالعه موردی کمک می‌کند بهتر بفهمیم.'), internalLinks: ['/services/content-production'], cta: 'مطالعه موردی فروش پوشاک', caption: 'مطالعه موردی فروش پوشاک', hashtags: ['فروش پوشاک', 'مطالعه موردی', 'تبدیل مشتری'], story: 'مطالعه موردی فروش پوشاک' }),
  it({ week: w, dayIndex: 1, type: REEL, title: 'ریlez مطالعه موردی پوشاک', subject: 'ریlez مطالعه موردی فروش پوشاک', audience: 'برندهای پوشاک', priority: HIGH, reelScenario: 'ریlez مطالعه موردی پوشاک: مورد، نتیجه، تصویر', textOnImage: 'مطالعه موردی پوشاک', caption: 'ریlez مطالعه موردی پوشاک', hashtags: ['فروش پوشاک', 'مطالعه موردی', 'ریlez'], story: 'ریlez مطالعه موردی پوشاک' }),
  it({ week: w, dayIndex: 2, type: POST, title: 'استراتژی تبدیل مخاطب به مشتری پوشاک', subject: 'استراتژی تبدیل مخاطب به مشتری پوشاک', audience: 'فروشگاه لباس زنانه و مردانه', priority: HIGH, seoTitle: 'تبدیل مخاطب به مشتری پوشاک', metaDescription: 'استراتژی تبدیل مخاطب به مشتری پوشاک', h1: 'تبدیل مخاطب به مشتری پوشاک', h2s: ['تبدیل مخاطب', 'فروش پوشاک'], keywords: ['تبدیل مخاطب', 'فروش پوشاک'], faq: faFaq('چگونه مخاطب را به مشتری پوشاک تبدیل کنیم؟', 'با ارائه محتوا مفید و CTA مناسب.'), internalLinks: ['/services/content-production'], cta: 'تبدیل مخاطب به مشتری', caption: 'استراتژی تبدیل مخاطب به مشتری پوشاک', hashtags: ['تبدیل مخاطب', 'فروش پوشاک', 'مشتری پوشاک'], story: 'استراتژی تبدیل مخاطب به مشتری پوشاک' }),
  it({ week: w, dayIndex: 3, type: REEL, title: 'ریlez تبدیل مخاطب به مشتری', subject: 'ریlez تبدیل مخاطب به مشتری پوشاک', audience: 'فروشگاه لباس زنانه و مردانه', priority: HIGH, reelScenario: 'ریlez تبدیل مخاطب: مخاطب، مشتری، CTA', textOnImage: 'تبدیل مخاطب به مشتری', caption: 'ریlez تبدیل مخاطب به مشتری', hashtags: ['تبدیل مخاطب', 'فروش پوشاک', 'ریlez'], story: 'ریlez تبدیل مخاطب به مشتری' }),
  it({ week: w, dayIndex: 4, type: POST, title: 'CTA مشاوره برای فروش پوشاک', subject: 'CTA مشاوره برای فروش پوشاک', audience: 'برندهای پوشاک', priority: HIGH, seoTitle: 'CTA مشاوره پوشاک', metaDescription: 'CTA مشاوره برای فروش پوشاک', h1: 'CTA مشاوره پوشاک', h2s: ['CTA مشاوره', 'فروش پوشاک'], keywords: ['CTA مشاوره', 'فروش پوشاک'], faq: faFaq('چرا CTA مشاوره برای فروش پوشاک مهم است؟', 'چون CTA مشاوره باعث تبدیل مخاطب به مشتری می‌شود.'), internalLinks: ['/consult'], cta: 'درخواست مشاوره پوشاک', caption: 'CTA مشاوره برای فروش پوشاک', hashtags: ['CTA مشاوره', 'فروش پوشاک', 'مشاوره'], story: 'CTA مشاوره برای فروش پوشاک' }),
  it({ week: w, dayIndex: 5, type: REEL, title: 'ریlez CTA مشاوره پوشاک', subject: 'ریlez CTA مشاوره برای فروش پوشاک', audience: 'برندهای پوشاک', priority: HIGH, reelScenario: 'ریlez CTA مشاوره پوشاک: مشاوره، CTA، تصویر', textOnImage: 'CTA مشاوره پوشاک', caption: 'ریlez CTA مشاوره پوشاک', hashtags: ['CTA مشاوره', 'فروش پوشاک', 'ریlez'], story: 'ریlez CTA مشاوره پوشاک' }),
];

/* تولید ۷۸ آیتم: ۱۳ هفته × ۶ روز (شنبه تا پنجشنبه) */
/* هفته ۱-۴ = ماه ۱، هفته ۵-۸ = ماه ۲، هفته ۹-۱۳ = ماه ۳ */
const buildPlan = (): ContentPlanItem[] => {
  const items: ContentPlanItem[] = [];
  for (let w = 1; w <= 13; w++) {
    if (w <= 4) items.push(...month1(w));
    else if (w <= 8) items.push(...month2(w));
    else items.push(...month3(w));
  }
  return items;
};

export const CONTENT_PLAN: ContentPlanItem[] = buildPlan();
