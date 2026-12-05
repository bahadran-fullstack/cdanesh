/* ==========================================================================
   کافه دانش — تنظیم تاریخ شروع برنامه محتوا
   مسیر: GET/POST /api/admin/content-plan/start-date (فقط ادمین)
   ========================================================================== */
import type { APIRoute } from 'astro';
import { q, q1 } from '../../../../lib/db';
import { ok, fail, unauthorized, serverError, readJson, str } from '../../../../lib/http';
import { sessionFromCookies } from '../../../../lib/auth';
import { logActivity } from '../../../../lib/seed';

const admin = (request: Request) => !!sessionFromCookies(request.headers.get('cookie') || '');

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const row = await q1<{ value: string }>(
      "SELECT value FROM content_plan_settings WHERE key = 'start_date'",
    );
    return ok({ start_date: row?.value || null });
  } catch (e) {
    return serverError(e);
  }
};

export const POST: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const body = await readJson(ctx.request);
    const startDate = str(body.start_date, 20);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return fail('تاریخ شروع معتبر نیست (YYYY-MM-DD)', 'VALIDATION', 400);
    }
    const start = new Date(startDate + 'T00:00:00');
    const day = start.getUTCDay();
    const persianDay = (day + 1) % 7; // شنبه=0
    if (persianDay !== 0) {
      return fail('تاریخ شروع باید شنبه باشد', 'VALIDATION', 400);
    }
    await q(
      `INSERT INTO content_plan_settings (key, value, updated_at)
       VALUES ('start_date', $1, now())
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
      [startDate],
    );
    const session = sessionFromCookies(ctx.request.headers.get('cookie') || '');
    await logActivity('update', 'content_plan', null, `تنظیم تاریخ شروع برنامه محتوا: ${startDate}`);
    return ok({ start_date: startDate }, 'تاریخ شروع برنامه محتوا ذخیره شد');
  } catch (e) {
    return serverError(e);
  }
};
