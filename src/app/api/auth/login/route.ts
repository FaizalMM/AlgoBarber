import { NextResponse } from 'next/server';
import {
  getSessionCookieConfig,
  signSessionToken,
  toPublicUser,
  verifyPassword,
} from '@/lib/auth';
import { readDb } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email || u.phone === email
    );

    // 4.2.2-c: Penanganan login salah
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Email/nomor telepon atau kata sandi salah. Silakan periksa kembali.' },
        { status: 401 }
      );
    }

    const publicUser = toPublicUser(user);
    const token = signSessionToken(publicUser);
    const response = NextResponse.json({ user: publicUser });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses login.' },
      { status: 500 }
    );
  }
}
