import crypto from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const SESSION_COOKIE = 'cd_member';
const STATE_COOKIE = 'cd_google_state';
const SESSION_TTL = 1000 * 60 * 60 * 24 * 14;
const STATE_TTL = 10 * 60 * 1000;

function signingSecret(): string {
  const value = process.env.MEMBER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || '';
  if (value.length < 32 && process.env.NODE_ENV === 'production') {
    throw new Error('MEMBER_SESSION_SECRET یا ADMIN_SESSION_SECRET باید حداقل ۳۲ کاراکتر باشد');
  }
  return value || 'cdanesh-local-member-auth-secret';
}
function sign(value: object): string {
  const body = Buffer.from(JSON.stringify(value)).toString('base64url');
  const mac = crypto.createHmac('sha256', signingSecret()).update(body).digest('base64url');
  return body + '.' + mac;
}
function verify<T>(token: string): T | null {
  try {
    const [body, signature, extra] = token.split('.');
    if (!body || !signature || extra) return null;
    const expected = crypto.createHmac('sha256', signingSecret()).update(body).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T & { exp?: number };
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}
function cookieValue(header: string, name: string): string {
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) {
      try { return decodeURIComponent(part.slice(index + 1).trim()); } catch { return ''; }
    }
  }
  return '';
}
function cookie(name: string, value: string, request: Request, maxAge: number): string {
  const secure = new URL(request.url).protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
  return name + '=' + encodeURIComponent(value) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (secure ? '; Secure' : '');
}
export function clearGoogleStateCookie(request: Request): string {
  return cookie(STATE_COOKIE, '', request, 0);
}
export function createGoogleState(request: Request): { state: string; cookie: string } {
  const state = crypto.randomBytes(32).toString('base64url');
  const signed = sign({ state, exp: Date.now() + STATE_TTL, purpose: 'google-oauth-state' });
  return { state, cookie: cookie(STATE_COOKIE, signed, request, STATE_TTL / 1000) };
}
export function verifyGoogleState(request: Request, received: string): boolean {
  const payload = verify<{ state: string; purpose: string }>(cookieValue(request.headers.get('cookie') || '', STATE_COOKIE));
  return !!payload && payload.purpose === 'google-oauth-state' && typeof received === 'string' &&
    Buffer.from(payload.state).length === Buffer.from(received).length &&
    crypto.timingSafeEqual(Buffer.from(payload.state), Buffer.from(received));
}
export interface MemberSession { id: number; email: string; name: string; avatar: string; role: 'member'; exp: number }
export function issueMemberSession(member: Omit<MemberSession, 'role' | 'exp'>, request: Request): string {
  const token = sign({ ...member, role: 'member', exp: Date.now() + SESSION_TTL });
  return cookie(SESSION_COOKIE, token, request, SESSION_TTL / 1000);
}
export function memberSessionFromRequest(request: Request): MemberSession | null {
  const token = cookieValue(request.headers.get('cookie') || '', SESSION_COOKIE);
  const payload = verify<MemberSession>(token);
  return payload?.role === 'member' ? payload : null;
}
export function memberLogoutCookie(request: Request): string {
  return cookie(SESSION_COOKIE, '', request, 0);
}

export function googleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const siteUrl = (process.env.SITE_URL || 'https://cdanesh.ir').replace(/\/$/, '');
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || siteUrl + '/api/member/auth/google/callback';
  return { clientId, clientSecret, redirectUri };
}

let googleJwks: ReturnType<typeof createRemoteJWKSet> | undefined;
export async function verifyGoogleIdToken(idToken: string, audience: string) {
  googleJwks ||= createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
  const { payload } = await jwtVerify(idToken, googleJwks, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience,
    algorithms: ['RS256'],
  });
  if (typeof payload.sub !== 'string' || typeof payload.email !== 'string' || payload.email_verified !== true) {
    throw new Error('Google account email is not verified');
  }
  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: typeof payload.name === 'string' ? payload.name.slice(0, 160) : payload.email,
    picture: typeof payload.picture === 'string' ? payload.picture.slice(0, 1000) : '',
  };
}
