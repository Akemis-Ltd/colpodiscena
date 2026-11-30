import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const ADMIN_COOKIE = 'cds_admin_session';
const INTRANET_COOKIE = 'cds_intranet_session';

function getSecret() {
  return process.env.SESSION_SECRET || process.env.DATABASE_URL || 'colpodiscena-dev-secret';
}

function signToken(scope: 'admin' | 'intranet') {
  const payload = `${scope}:${Date.now()}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined, expectedScope: 'admin' | 'intranet') {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload.startsWith(`${expectedScope}:`)) return false;
  const expected = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function checkAdminCredentials(username: string, password: string) {
  const expectedUser = (process.env.ADMIN_USERNAME || 'Colpodiscena').trim().toLowerCase();
  const expectedPass = process.env.ADMIN_PASSWORD || 'colpodiscena-admin';
  const userMatches = username.trim().toLowerCase() === expectedUser;
  const a = Buffer.from(password);
  const b = Buffer.from(expectedPass);
  if (!userMatches || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function checkPassword(scope: 'admin' | 'intranet', candidate: string) {
  const expected =
    scope === 'admin'
      ? process.env.ADMIN_PASSWORD || 'colpodiscena-admin'
      : process.env.INTRANET_PASSWORD || process.env.ADMIN_PASSWORD || 'colpodiscena-intranet';
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function setSession(scope: 'admin' | 'intranet') {
  const store = await cookies();
  store.set(scope === 'admin' ? ADMIN_COOKIE : INTRANET_COOKIE, signToken(scope), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession(scope: 'admin' | 'intranet') {
  const store = await cookies();
  store.delete(scope === 'admin' ? ADMIN_COOKIE : INTRANET_COOKIE);
}

export async function isAuthenticated(scope: 'admin' | 'intranet') {
  const store = await cookies();
  const token = store.get(scope === 'admin' ? ADMIN_COOKIE : INTRANET_COOKIE)?.value;
  return verifyToken(token, scope);
}
