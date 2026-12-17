import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import {
  calculateQueueStats,
  getTodayIsoDate,
  shouldAutoCancelForLateness,
} from '@/lib/booking-logic';
import { readDb, writeDb } from '@/lib/store';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Silakan masuk terlebih dahulu.' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const db = readDb();
  const idx = db.bookings.findIndex((b) => b.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: 'Booking tidak ditemukan.' }, { status: 404 });
  }

  const booking = db.bookings[idx];
  const isAdmin = session.role === 'admin';
  const isOwner = booking.userId === session.userId;

  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 });
  }

  // Pelanggan may cancel their own booking or submit payment confirmation
  if (!isAdmin) {
    if (body.status === 'dibatalkan') {
      if (booking.status === 'selesai') {
        return NextResponse.json(
          { error: 'Pesanan yang sudah selesai tidak dapat dibatalkan.' },
          { status: 400 }
        );
      }
      db.bookings[idx] = {
        ...booking,
        status: 'dibatalkan',
        cancelReason: body.cancelReason || 'Dibatalkan oleh pelanggan (slot otomatis kosong).',
      };
    } else if (body.paymentStatus === 'menunggu_verifikasi') {
      db.bookings[idx] = {
        ...booking,
        paymentMethod: body.paymentMethod || booking.paymentMethod,
        paymentStatus: 'menunggu_verifikasi',
      };
    } else {
      return NextResponse.json(
        { error: 'Perubahan status hanya diizinkan untuk admin.' },
        { status: 403 }
      );
    }

    writeDb(db);
    return NextResponse.json({
      booking: db.bookings[idx],
      queueStats: calculateQueueStats(db.bookings, getTodayIsoDate()),
    });
  }

  // Admin updates
  let nextStatus = body.status ?? booking.status;
  let nextCancelReason = body.cancelReason ?? booking.cancelReason;
  const nextLateCount =
    body.lateQueueCount !== undefined
      ? Number(body.lateQueueCount)
      : booking.lateQueueCount;

  // 4.4.2-c: Pembatalan langsung bila pelanggan terlambat melebihi 2 antrean
  if (shouldAutoCancelForLateness(nextLateCount) && nextStatus !== 'selesai') {
    nextStatus = 'dibatalkan';
    nextCancelReason =
      'Dibatalkan otomatis: pelanggan terlambat melebihi 2 antrean (slot dibebaskan).';
  }

  db.bookings[idx] = {
    ...booking,
    status: nextStatus,
    cancelReason: nextCancelReason,
    lateQueueCount: nextLateCount,
    paymentMethod: body.paymentMethod ?? booking.paymentMethod,
    paymentStatus: body.paymentStatus ?? booking.paymentStatus,
  };

  writeDb(db);
  return NextResponse.json({
    booking: db.bookings[idx],
    queueStats: calculateQueueStats(db.bookings, getTodayIsoDate()),
  });
}
