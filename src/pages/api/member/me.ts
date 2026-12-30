import type { APIRoute } from 'astro';
import { memberSessionFromRequest } from '../../../lib/member-auth';

export const prerender = false;
export const GET: APIRoute = async ({ request }) => {
  const member = memberSessionFromRequest(request);
  return new Response(JSON.stringify(member ? {
    ok: true, logged: true,
    user: { id: member.id, email: member.email, name: member.name, avatar: member.avatar },
  } : { ok: true, logged: false }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
};
