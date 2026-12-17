import { NextResponse } from 'next/server';
import { getClearSessionCookieConfig, getSessionFromCookies, toPublicUser } from '@/lib/auth';
import { readDb } from '@/lib/store';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: toPublicUser(user) });
}

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(getClearSessionCookieConfig());
  return response;
}
