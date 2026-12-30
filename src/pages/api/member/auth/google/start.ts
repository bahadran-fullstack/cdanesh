import type { APIRoute } from 'astro';
import { createGoogleState, googleOAuthConfig } from '../../../../../lib/member-auth';

export const prerender = false;
export const GET: APIRoute = async ({ request, redirect }) => {
  const { clientId, redirectUri } = googleOAuthConfig();
  if (!clientId) return redirect('/login?error=google_not_configured', 302);
  const { state, cookie } = createGoogleState(request);
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');
  return new Response(null, { status: 302, headers: { location: url.toString(), 'set-cookie': cookie, 'cache-control': 'no-store' } });
};
