import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/store';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Akses khusus admin.' }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const db = readDb();
  const idx = db.services.findIndex((s) => s.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: 'Layanan tidak ditemukan.' }, { status: 404 });
  }

  const current = db.services[idx];
  db.services[idx] = {
    ...current,
    name: body.name !== undefined ? String(body.name) : current.name,
    category: body.category !== undefined ? body.category : current.category,
    description:
      body.description !== undefined ? String(body.description) : current.description,
    price: body.price !== undefined ? Number(body.price) : current.price,
    durationMinutes:
      body.durationMinutes !== undefined
        ? Number(body.durationMinutes)
        : current.durationMinutes,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : current.isActive,
    isPopular:
      body.isPopular !== undefined ? Boolean(body.isPopular) : current.isPopular,
  };

  writeDb(db);
  return NextResponse.json({ service: db.services[idx] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Akses khusus admin.' }, { status: 403 });
  }

  const { id } = await context.params;
  const db = readDb();
  const exists = db.services.some((s) => s.id === id);
  if (!exists) {
    return NextResponse.json({ error: 'Layanan tidak ditemukan.' }, { status: 404 });
  }

  db.services = db.services.filter((s) => s.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
