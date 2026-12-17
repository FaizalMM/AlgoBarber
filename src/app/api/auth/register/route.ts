import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  hashPassword,
  signSessionToken,
  toPublicUser,
} from '@/lib/auth';
import { readDb, writeDb } from '@/lib/store';
import type { User } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nama lengkap, email, dan kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    if (exists) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar. Silakan masuk dengan akun Anda.' },
        { status: 409 }
      );
    }

    const newUser: User = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone: phone || '081200000000',
      passwordHash: hashPassword(password),
      role: 'pelanggan',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const publicUser = toPublicUser(newUser);
    const token = signSessionToken(publicUser);
    const response = NextResponse.json({ user: publicUser }, { status: 201 });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mendaftarkan akun.' },
      { status: 500 }
    );
  }
}
