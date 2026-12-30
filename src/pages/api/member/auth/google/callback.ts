import type { APIRoute } from 'astro';
import { q1 } from '../../../../../../lib/db';
import { clearGoogleStateCookie, googleOAuthConfig, issueMemberSession, verifyGoogleIdToken, verifyGoogleState } from '../../../../../../lib/member-auth';

export const prerender = false;
export const GET: APIRoute = async ({ request, url, redirect }) => {
  const fail = (reason: string) => new Response(null, {
    status: 302,
    headers: { location: '/login?error=' + encodeURIComponent(reason), 'set-cookie': clearGoogleStateCookie(request), 'cache-control': 'no-store' },
  });
  try {
    const providerError = url.searchParams.get('error');
    if (providerError) return fail('google_cancelled');
    const code = url.searchParams.get('code') || '';
    const state = url.searchParams.get('state') || '';
    if (!code || !state || !verifyGoogleState(request, state)) return fail('invalid_oauth_state');

    const { clientId, clientSecret, redirectUri } = googleOAuthConfig();
    if (!clientId || !clientSecret) return fail('google_not_configured');

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id: clientId, client_secret: clientSecret,
        redirect_uri: redirectUri, grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!tokenResponse.ok) return fail('google_token_exchange_failed');
    const tokenData = await tokenResponse.json() as { id_token?: string };
    if (!tokenData.id_token) return fail('google_id_token_missing');
    const googleUser = await verifyGoogleIdToken(tokenData.id_token, clientId);

    const member = await q1<{ id: number; email: string; display_name: string; avatar_url: string }>(
      `INSERT INTO member_accounts (provider, provider_sub, email, email_verified, display_name, avatar_url, last_login_at)
       VALUES ('google', $1, $2, true, $3, $4, now())
       ON CONFLICT (provider, provider_sub) DO UPDATE SET
         email = EXCLUDED.email, email_verified = true, display_name = EXCLUDED.display_name,
         avatar_url = EXCLUDED.avatar_url, last_login_at = now()
       RETURNING id, email, display_name, avatar_url`,
      [googleUser.sub, googleUser.email, googleUser.name, googleUser.picture],
    );
    if (!member) return fail('member_account_create_failed');

    const sessionCookie = issueMemberSession({
      id: member.id, email: member.email, name: member.display_name, avatar: member.avatar_url,
    }, request);
    const headers = new Headers({
      location: '/account',
      'set-cookie': sessionCookie,
      'cache-control': 'no-store',
    });
    headers.append('set-cookie', clearGoogleStateCookie(request));
    return new Response(null, { status: 302, headers });
  } catch (error) {
    console.error('[member-auth] Google OAuth callback failed:', error);
    return fail('google_auth_failed');
  }
};
