import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/store';

export async function GET() {
  const db = readDb();
  return NextResponse.json({ profile: db.profile });
}

export async function PATCH(request: Request) {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Akses khusus admin.' }, { status: 403 });
  }

  const body = await request.json();
  const db = readDb();
  db.profile = {
    ...db.profile,
    ...body,
  };
  writeDb(db);
  return NextResponse.json({ profile: db.profile });
}
