/* ==========================================================================
   کافه دانش — API تقویم اجرایی محتوا (تک آیتم)
   مسیر: /api/admin/content-calendar/[id] (فقط ادمین)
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

export const GET: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const id = num(ctx.params.id, 0);
    if (!id) return fail('شناسه معتبر نیست', 'BAD_ID', 400);
    const row = await q1<Record<string, unknown>>(
      `SELECT id, title, subject, content_type, execute_date, priority, status, notes,
              checklist, content_json, article_id, created_by, created_at, updated_at
         FROM content_calendar WHERE id = $1`,
      [id],
    );
    if (!row) return fail('آیتم تقویم پیدا نشد', 'NOT_FOUND', 404);
    return ok(row);
  } catch (e) {
    return serverError(e);
  }
};

export const PUT: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const id = num(ctx.params.id, 0);
    if (!id) return fail('شناسه معتبر نیست', 'BAD_ID', 400);
    const existing = await q1<Record<string, unknown>>('SELECT * FROM content_calendar WHERE id = $1', [id]);
    if (!existing) return fail('آیتم تقویم پیدا نشد', 'NOT_FOUND', 404);

    const body = await readJson(ctx.request);
    const sets: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    const setField = (key: string, val: unknown, allowed?: string[]) => {
      if (val === undefined) return;
      if (allowed && !allowed.includes(String(val))) return;
      sets.push(`${key} = $${i++}`);
      values.push(val);
    };

    const title = str(body.title, 200);
    if (title !== undefined) { if (!title) return fail('عنوان نمی‌تواند خالی باشد', 'VALIDATION', 400); setField('title', title); }
    const subject = str(body.subject, 500);
    if (subject !== undefined) setField('subject', subject);
    const content_type = str(body.content_type, 30);
    if (content_type !== undefined) setField('content_type', content_type, ALLOWED_TYPES);
    const execute_date = str(body.execute_date, 20);
    if (execute_date !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(execute_date)) return fail('تاریخ اجرا معتبر نیست', 'VALIDATION', 400);
      setField('execute_date', execute_date);
    }
    const priority = str(body.priority, 20);
    if (priority !== undefined) setField('priority', priority, ALLOWED_PRIORITIES);
    const status = str(body.status, 40);
    if (status !== undefined) setField('status', status, ALLOWED_STATUSES);
    const notes = str(body.notes, 3000);
    if (notes !== undefined) setField('notes', notes);
    if (body.checklist !== undefined) {
      const checklist = Array.isArray(body.checklist) ? body.checklist : [];
      sets.push(`checklist = $${i++}`); values.push(JSON.stringify(checklist));
    }
    if (body.content_json !== undefined && typeof body.content_json === 'object') {
      sets.push(`content_json = $${i++}`); values.push(JSON.stringify(body.content_json));
    }
    if (body.article_id !== undefined) {
      const article_id = body.article_id !== null && body.article_id !== ''
        ? (() => { const n = Number(body.article_id); return Number.isFinite(n) ? n : null; })()
        : null;
      sets.push(`article_id = $${i++}`); values.push(article_id);
    }
    sets.push(`updated_at = now()`);

    if (sets.length <= 1) return fail('هیچ فیلد برای ویرایش ارسال نشده', 'EMPTY');

    const row = await q1<Record<string, unknown>>(
      `UPDATE content_calendar SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`,
      [...values, id],
    );
    await logActivity('update', 'content_calendar', id, `ویرایش آیتم تقویم محتوا id=${id}`);
    return ok(row, 'آیتم تقویم محتوا ذخیره شد');
  } catch (e) {
    return serverError(e);
  }
};

export const DELETE: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const id = num(ctx.params.id, 0);
    if (!id) return fail('شناسه معتبر نیست', 'BAD_ID', 400);
    const row = await q1<{ title: string }>('SELECT title FROM content_calendar WHERE id = $1', [id]);
    if (!row) return fail('آیتم تقویم پیدا نشد', 'NOT_FOUND', 404);
    await q('DELETE FROM content_calendar WHERE id = $1', [id]);
    await logActivity('delete', 'content_calendar', id, `حذف آیتم تقویم محتوا: ${row.title}`);
    return ok({ id }, 'آیتم تقویم محتوا حذف شد');
  } catch (e) {
    return serverError(e);
  }
};
