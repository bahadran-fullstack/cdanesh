import type { APIRoute } from 'astro';
import { memberLogoutCookie } from '../../../lib/member-auth';

export const prerender = false;
export const POST: APIRoute = async ({ request }) => new Response(JSON.stringify({ ok: true }), {
  status: 200,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'set-cookie': memberLogoutCookie(request),
    'cache-control': 'no-store',
  },
});
