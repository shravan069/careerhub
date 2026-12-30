import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './db';

const COOKIE_NAME = 'careerhub_session';
const SECRET = process.env.SESSION_SECRET || 'careerhub-dev-secret-change-me';

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

export function createToken(userId) {
  const payload = Buffer.from(JSON.stringify({ uid: userId, iat: Date.now() })).toString('base64url');
  return (payload) + '.' + (sign(payload));
}

export function readToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data && data.uid ? data : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId) {
  cookies().set(COOKIE_NAME, createToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSessionCookie() {
  cookies().set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  const data = readToken(token);
  if (!data) return null;

  try {
    return await prisma.user.findUnique({
      where: { id: data.uid },
      include: { company: true },
    });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function requireCandidate() {
  const user = await requireUser();
  if (user.role !== 'CANDIDATE') redirect('/recruiter');
  return user;
}

export async function requireRecruiter() {
  const user = await requireUser();
  if (user.role !== 'RECRUITER') redirect('/dashboard');
  return user;
}
