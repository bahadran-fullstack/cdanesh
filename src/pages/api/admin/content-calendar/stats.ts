/* ==========================================================================
   کافه دانش — گزارش کارهای تقویم محتوا
   مسیر: GET /api/admin/content-calendar/stats (فقط ادمین)
   ========================================================================== */
import type { APIRoute } from 'astro';
import { q } from '../../../../lib/db';
import { ok, unauthorized, serverError } from '../../../../lib/http';
import { sessionFromCookies } from '../../../../lib/auth';

const admin = (request: Request) => !!sessionFromCookies(request.headers.get('cookie') || '');

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const total = await q<{ cnt: number }>('SELECT COUNT(*)::int AS cnt FROM content_calendar');
    const byStatus = await q<{ status: string; cnt: number }>(
      `SELECT status, COUNT(*)::int AS cnt FROM content_calendar GROUP BY status ORDER BY status`,
    );
    const byType = await q<{ content_type: string; cnt: number }>(
      `SELECT content_type, COUNT(*)::int AS cnt FROM content_calendar GROUP BY content_type ORDER BY content_type`,
    );
    const byPriority = await q<{ priority: string; cnt: number }>(
      `SELECT priority, COUNT(*)::int AS cnt FROM content_calendar GROUP BY priority ORDER BY priority`,
    );
    const upcoming = await q<{ id: number; title: string; execute_date: string; status: string; content_type: string }>(
      `SELECT id, title, execute_date, status, content_type FROM content_calendar
         WHERE status NOT IN ('published','paused')
         ORDER BY execute_date ASC, id ASC LIMIT 10`,
    );
    const published = await q<{ id: number; title: string; execute_date: string }>(
      `SELECT id, title, execute_date FROM content_calendar
         WHERE status = 'published' ORDER BY execute_date DESC LIMIT 10`,
    );
    return ok({
      total: Number(total[0]?.cnt || 0),
      byStatus,
      byType,
      byPriority,
      upcoming,
      published,
    }, 'گزارش تقویم محتوا بارگذاری شد');
  } catch (e) {
    return serverError(e);
  }
};
