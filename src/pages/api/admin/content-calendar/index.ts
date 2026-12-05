/* ==========================================================================
   کافه دانش — API تقویم اجرایی محتوا
   مسیر: /api/admin/content-calendar (فقط ادمین — میان‌افزار و چک دوگانه-session)
   ========================================================================== */
import type { APIRoute } from 'astro';
import { q, q1 } from '../../../../lib/db';
import { ok, fail, unauthorized, serverError, readJson, num, str } from '../../../../lib/http';
import { sessionFromCookies } from '../../../../lib/auth';
import { logActivity } from '../../../../lib/seed';

const ALLOWED_STATUSES = [
  'planned', 'in_production', 'draft', 'needs_admin_review', 'approved',
  'ready_to_publish', 'published', 'paused',
];
const ALLOWED_TYPES = ['article', 'reel', 'post', 'story'];
const ALLOWED_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const admin = (request: Request) => !!sessionFromCookies(request.headers.get('cookie') || '');

export const prerender = false;

/* ---------- GET: فهرست آیتم‌های تقویم ---------- */
export const GET: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const url = new URL(ctx.request.url);
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    const from = url.searchParams.get('from'); // YYYY-MM-DD
    const to = url.searchParams.get('to');
    const search = url.searchParams.get('q');
    const limit = Math.min(500, Math.max(1, num(url.searchParams.get('limit'), 200)));
    const params: unknown[] = [];
    let where = 'WHERE 1=1';
    if (status && ALLOWED_STATUSES.includes(status)) {
      params.push(status); where += ` AND status = $${params.length}`;
    }
    if (type && ALLOWED_TYPES.includes(type)) {
      params.push(type); where += ` AND content_type = $${params.length}`;
    }
    if (from) { params.push(from); where += ` AND execute_date >= $${params.length}`; }
    if (to) { params.push(to); where += ` AND execute_date <= $${params.length}`; }
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (title ILIKE $${params.length} OR subject ILIKE $${params.length + 1} OR notes ILIKE $${params.length + 2})`;
      params.push(`%${search}%`, `%${search}%`);
    }
    const rows = await q<Record<string, unknown>>(
      `SELECT id, title, subject, content_type, execute_date, priority, status, notes,
              checklist, content_json, article_id, created_by, created_at, updated_at
         FROM content_calendar ${where}
         ORDER BY execute_date ASC, id ASC
         LIMIT $${params.length + 1}`,
      [...params, limit],
    );
    return ok(rows, 'لیست تقویم محتوای اجرایی بارگذاری شد');
  } catch (e) {
    return serverError(e);
  }
};

/* ---------- POST: ایجاد آیتم جدید تقویم ---------- */
export const POST: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const body = await readJson(ctx.request);
    const title = str(body.title, 200);
    if (!title) return fail('عنوان الزامی است', 'VALIDATION', 400);
    const subject = str(body.subject, 500);
    const content_type = str(body.content_type, 30) || 'article';
    if (!ALLOWED_TYPES.includes(content_type)) return fail('نوع محتوا معتبر نیست', 'VALIDATION', 400);
    const execute_date = str(body.execute_date, 20);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(execute_date)) return fail('تاریخ اجرا معتبر نیست (YYYY-MM-DD)', 'VALIDATION', 400);
    const priority = str(body.priority, 20) || 'medium';
    if (!ALLOWED_PRIORITIES.includes(priority)) return fail('اولویت معتبر نیست', 'VALIDATION', 400);
    const status = str(body.status, 40) || 'planned';
    if (!ALLOWED_STATUSES.includes(status)) return fail('وضعیت معتبر نیست', 'VALIDATION', 400);
    const notes = str(body.notes, 3000);
    const checklist = Array.isArray(body.checklist) ? body.checklist : [];
    const content_json = (body.content_json && typeof body.content_json === 'object') ? body.content_json : {};
    const article_id = body.article_id !== undefined && body.article_id !== null && body.article_id !== ''
      ? (() => { const n = Number(body.article_id); return Number.isFinite(n) ? n : null; })()
      : null;
    const session = sessionFromCookies(ctx.request.headers.get('cookie') || '');
    const created_by = session?.u || 'admin';

    const row = await q1<{ id: number }>(
      `INSERT INTO content_calendar
         (title, subject, content_type, execute_date, priority, status, notes, checklist, content_json, article_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11)
       RETURNING id`,
      [title, subject, content_type, execute_date, priority, status, notes, JSON.stringify(checklist), JSON.stringify(content_json), article_id, created_by],
    );
    if (!row) return fail('ایجاد آیتم تقویم ناموفق بود', 'INSERT_FAIL', 500);
    await logActivity('create', 'content_calendar', row.id, `ایجاد آیتم تقویم محتوا: ${title}`);
    return ok({ id: row.id }, 'آیتم تقویم محتوا ایجاد شد');
  } catch (e) {
    return serverError(e);
  }
};
