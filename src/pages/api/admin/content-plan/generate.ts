/* ==========================================================================
   کافه دانش — تولید برنامه ۱۳ هفته‌ای محتوا
   مسیر: POST /api/admin/content-plan/generate (فقط ادمین)
   Takes start_date (YYYY-MM-DD, شنبه) and inserts 78 calendar items
   (39 پست + ۳۹ ریلز) بدون تعیین تاریخ قطعی بدون تأیید مدیر.
   ========================================================================== */
import type { APIRoute } from 'astro';
import { q, q1 } from '../../../../lib/db';
import { ok, fail, unauthorized, serverError, readJson, str } from '../../../../lib/http';
import { sessionFromCookies } from '../../../../lib/auth';
import { logActivity } from '../../../../lib/seed';
import { CONTENT_PLAN } from '../../../../lib/content-plan';

const admin = (request: Request) => !!sessionFromCookies(request.headers.get('cookie') || '');

export const prerender = false;

export const POST: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const body = await readJson(ctx.request);
    const startDate = str(body.start_date, 20);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return fail('تاریخ شروع معتبر نیست (YYYY-MM-DD) و باید شنبه باشد', 'VALIDATION', 400);
    }
    const start = new Date(startDate + 'T00:00:00');
    const day = start.getUTCDay(); // 0=Sun ... 6=Sat
    // maps persian: شنبه=0..جمعه=6. JS: Sun=0..Sat=6. شنبه(JS 6) -> فارسی 0
    const persianDay = (day + 1) % 7; // شنبه=0, یکشنبه=1, ..., جمعه=6
    if (persianDay !== 0) {
      return fail('تاریخ شروع باید شنبه باشد', 'VALIDATION', 400);
    }

    /* انتخاب�넓: اگر برنامه قبلی وجود دارد، مدیر باید تایید overwrite کند */
    const overwrite = str(body.overwrite, 10) === 'true';
    if (!overwrite) {
      const existing = await q1<{ cnt: number }>('SELECT COUNT(*)::int AS cnt FROM content_calendar');
      if (existing && Number(existing.cnt) > 0) {
        return fail('برنامه قبلی وجود دارد. برای بازساز rewrite=true بفرستید.', 'CONFLICT', 409);
      }
    }

    const session = sessionFromCookies(ctx.request.headers.get('cookie') || '');
    const created_by = session?.u || 'admin';

    let inserted = 0;
    for (const item of CONTENT_PLAN) {
      /* execute_date = start + (week-1)*7 days + dayIndex days */
      const exec = new Date(start);
      exec.setUTCDate(start.getUTCDate() + (item.week - 1) * 7 + item.dayIndex);
      const iso = exec.toISOString().slice(0, 10);

      /* content_json با جزئیات تولید محتوا (مقاله/ریلز/پست) */
      const contentJson: Record<string, unknown> = {};
      if (item.seoTitle) contentJson.seoTitle = item.seoTitle;
      if (item.metaDescription) contentJson.metaDescription = item.metaDescription;
      if (item.h1) contentJson.h1 = item.h1;
      if (item.h2s) contentJson.h2s = item.h2s;
      if (item.keywords) contentJson.keywords = item.keywords;
      if (item.faq) contentJson.faq = item.faq;
      if (item.internalLinks) contentJson.internalLinks = item.internalLinks;
      if (item.cta) contentJson.cta = item.cta;
      if (item.reelScenario) contentJson.reelScenario = item.reelScenario;
      if (item.textOnImage) contentJson.textOnImage = item.textOnImage;
      if (item.slideStructure) contentJson.slideStructure = item.slideStructure;
      if (item.caption) contentJson.caption = item.caption;
      if (item.hashtags) contentJson.hashtags = item.hashtags;
      if (item.story) contentJson.story = item.story;

      const defaultChecklist = item.type === 'article'
        ? [{ id: 'c1', text: 'تایید عنوان سئو و توضیحات متا', done: false },
          { id: 'c2', text: 'ساختار H1 و H2 بررسی شود', done: false },
          { id: 'c3', text: 'لینک‌سازی داخلی اضافه شود', done: false },
          { id: 'c4', text: 'CTA مشاوره درج شود', done: false }]
        : [{ id: 'c1', text: 'سناریو approved شود', done: false },
          { id: 'c2', text: 'متن روی تصویر/کپشن نهایی شود', done: false },
          { id: 'c3', text: 'هشتگ‌های مرتبط اضافه شود', done: false },
          { id: 'c4', text: 'استوری مکمل تهیه شود', done: false }];

      await q(
        `INSERT INTO content_calendar
           (title, subject, content_type, execute_date, priority, status, notes, checklist, content_json, article_id, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11)`,
        [item.title, item.subject, item.type, iso, item.priority, item.status,
         item.subject, JSON.stringify(defaultChecklist), JSON.stringify(contentJson), null, created_by],
      );
      inserted++;
    }

    await q(
      `INSERT INTO content_plan_settings (key, value, updated_at)
       VALUES ('start_date', $1, now())
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
      [startDate],
    );
    await logActivity('create', 'content_plan', null, `تولید برنامه ۱۳ هفته‌ای (${inserted} آیتم) از تاریخ ${startDate}`);

    return ok({ inserted, start_date: startDate }, 'برنامه ۱۳ هفته‌ای محتوا تولید شد');
  } catch (e) {
    return serverError(e);
  }
};
