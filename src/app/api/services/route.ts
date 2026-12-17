import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/store';
import type { Service } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get('all') === 'true';
  const db = readDb();

  const services = includeInactive
    ? db.services
    : db.services.filter((s) => s.isActive);

  return NextResponse.json({
    services,
    profile: db.profile,
  });
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Akses khusus admin.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const category = body.category || 'Haircut';
    const description = String(body.description || '').trim();
    const price = Number(body.price || 0);
    const durationMinutes = Number(body.durationMinutes || 30);

    if (!name || price <= 0 || durationMinutes <= 0) {
      return NextResponse.json(
        { error: 'Nama layanan, tarif, dan durasi wajib diisi dengan benar.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const newService: Service = {
      id: `svc-${crypto.randomUUID().slice(0, 6)}`,
      name,
      category,
      description:
        description || 'Layanan grooming profesional dengan standar presisi AlgoBarber.',
      price,
      durationMinutes,
      image: body.image || '/images/style-textured-crop.jpg',
      features: Array.isArray(body.features)
        ? body.features
        : ['Konsultasi gaya personal', 'Finishing styling premium'],
      isPopular: Boolean(body.isPopular),
      isActive: true,
    };

    db.services.push(newService);
    writeDb(db);
    return NextResponse.json({ service: newService }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menambahkan layanan.' },
      { status: 500 }
    );
  }
}
