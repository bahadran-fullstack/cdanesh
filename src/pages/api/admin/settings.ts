/* API تنظیمات سایت — /api/admin/settings */
import type { APIRoute } from 'astro';
import { getSiteSettings, saveSiteSettings, logActivity } from '../../../lib/seed';
import { ok, fail, unauthorized, serverError, readJson } from '../../../lib/http';
import { sessionFromCookies } from '../../../lib/auth';

export const prerender = false;

const admin = (request: Request) => !!sessionFromCookies(request.headers.get('cookie') || '');

export const GET: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    return ok(await getSiteSettings());
  } catch (e) {
    return serverError(e);
  }
};

export const PUT: APIRoute = async (ctx) => {
  if (!admin(ctx.request)) return unauthorized();
  try {
    const body = (await readJson(ctx.request)) as {
      identity?: Record<string, unknown>;
      contact?: Record<string, unknown>;
      seo?: Record<string, unknown>;
      menu?: Record<string, unknown>;
      footer?: Record<string, unknown>;
      homepage?: Record<string, unknown>;
      marketing?: Record<string, unknown>;
    };
    const current = (await getSiteSettings()) as unknown as Record<string, Record<string, unknown>>;

    /* ادغام بخش‌به‌بخش — کلیدهای ارسال‌نشده دست‌نخورده می‌مانند */
    const merged: Record<string, Record<string, unknown>> = {
      ...current,
      ...(body.identity ? { identity: { ...current.identity, ...body.identity } } : {}),
      ...(body.contact ? { contact: { ...current.contact, ...body.contact } } : {}),
      ...(body.seo ? { seo: { ...current.seo, ...body.seo, keywords: Array.isArray(body.seo.keywords) ? body.seo.keywords : current.seo?.keywords } } : {}),
      ...(body.menu ? { menu: { ...current.menu, ...body.menu } } : {}),
      ...(body.footer ? { footer: { ...current.footer, ...body.footer } } : {}),
      ...(body.homepage ? { homepage: { ...current.homepage, ...body.homepage } } : {}),
      ...(body.marketing ? { marketing: { ...current.marketing, ...body.marketing } } : {}),
    };

    /* اعتبارسنجی‌های کلیدی */
    const email = String(merged.contact?.email ?? '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return fail('ایمیل واردشده معتبر نیست', 'VALIDATION');
    }

    if (body.marketing) {
      const marketing = merged.marketing || {};
      const ga4 = String(marketing.ga4MeasurementId || '').trim();
      const clarity = String(marketing.clarityProjectId || '').trim();
      if (ga4 && !/^G-[A-Z0-9]+$/.test(ga4)) return fail('شناسه GA4 باید با G- شروع شود', 'VALIDATION');
      if (clarity && !/^[a-z0-9]{6,32}$/i.test(clarity)) return fail('شناسه Clarity معتبر نیست', 'VALIDATION');
      if (marketing.enableGA4 === true && !ga4) return fail('برای فعال‌سازی GA4 ابتدا Measurement ID را وارد کنید', 'VALIDATION');
      if (marketing.enableClarity === true && !clarity) return fail('برای فعال‌سازی Clarity ابتدا Project ID را وارد کنید', 'VALIDATION');
      if (!Array.isArray(marketing.utmLinks)) return fail('فهرست لینک‌های UTM معتبر نیست', 'VALIDATION');
      if (marketing.utmLinks.length > 200) return fail('حداکثر ۲۰۰ لینک UTM قابل نگهداری است', 'VALIDATION');
      for (const item of marketing.utmLinks) {
        try {
          const url = new URL(String(item?.url || ''));
          if (!['http:', 'https:'].includes(url.protocol)) throw new Error('protocol');
          for (const key of ['source', 'medium', 'campaign']) {
            if (typeof item?.[key] !== 'string' || !item[key].trim() || item[key].length > 160) throw new Error(key);
          }
          if (typeof item?.id !== 'string' || item.id.length > 80) throw new Error('id');
        } catch {
          return fail('یکی از لینک‌های UTM یا مشخصات آن معتبر نیست', 'VALIDATION');
        }
      }
    }

    await saveSiteSettings(merged as unknown as Parameters<typeof saveSiteSettings>[0]);
    await logActivity('update', 'settings', null, 'تنظیمات سایت ذخیره شد');
    return ok(merged, 'تنظیمات با موفقیت ذخیره شد');
  } catch (e) {
    return serverError(e);
  }
};
