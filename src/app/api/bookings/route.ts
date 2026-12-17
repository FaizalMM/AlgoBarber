import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import {
  calculateQueueStats,
  calculateServicesTotals,
  findNextAvailableWalkInSlot,
  getTodayIsoDate,
  hasSlotConflict,
  minutesToTime,
  timeToMinutes,
} from '@/lib/booking-logic';
import { readDb, writeDb } from '@/lib/store';
import type { Booking, PaymentMethod } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateFilter = searchParams.get('date');
  const session = await getSessionFromCookies();
  const db = readDb();
  const today = getTodayIsoDate();
  const queueStats = calculateQueueStats(db.bookings, today);

  if (!session) {
    return NextResponse.json({
      bookings: [],
      queueStats,
    });
  }

  let bookings = db.bookings;
  if (session.role !== 'admin') {
    bookings = bookings.filter((b) => b.userId === session.userId);
  }
  if (dateFilter) {
    bookings = bookings.filter((b) => b.date === dateFilter);
  }

  bookings = [...bookings].sort((a, b) => {
    const da = `${a.date} ${a.startTime}`;
    const dbStr = `${b.date} ${b.startTime}`;
    return da.localeCompare(dbStr);
  });

  return NextResponse.json({
    bookings,
    queueStats,
  });
}

export async function POST(request: Request) {
  try {
    const session = await getSessionFromCookies();
    const body = await request.json();
    const db = readDb();

    const isWalkIn = body.source === 'walk-in';
    if (isWalkIn && (!session || session.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Pencatatan walk-in hanya dapat dilakukan oleh Admin/Tukang Cukur.' },
        { status: 403 }
      );
    }

    const serviceIds: string[] = Array.isArray(body.serviceIds)
      ? body.serviceIds.map(String)
      : [];

    if (serviceIds.length === 0) {
      return NextResponse.json(
        { error: 'Pilih minimal satu layanan.' },
        { status: 400 }
      );
    }

    const selectedServices = db.services.filter(
      (s) => serviceIds.includes(s.id) && s.isActive
    );

    if (selectedServices.length === 0) {
      return NextResponse.json(
        { error: 'Layanan yang dipilih tidak ditemukan atau tidak aktif.' },
        { status: 404 }
      );
    }

    // 4.4.2-a & 4.7.1-a: Total durasi & nominal dari layanan yang dipilih
    const { totalDuration, totalPrice } = calculateServicesTotals(selectedServices);
    const date = String(body.date || getTodayIsoDate());
    let startTime = body.startTime ? String(body.startTime) : '';
    let endTime = '';

    if (isWalkIn && !startTime) {
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const nextSlot = findNextAvailableWalkInSlot(
        db.bookings,
        date,
        totalDuration,
        nowMin
      );
      if (!nextSlot) {
        return NextResponse.json(
          { error: 'Tidak ada slot tersisa hari ini untuk durasi layanan tersebut.' },
          { status: 409 }
        );
      }
      startTime = nextSlot.startTime;
      endTime = nextSlot.endTime;
    } else {
      if (!startTime) {
        return NextResponse.json(
          { error: 'Waktu booking wajib dipilih.' },
          { status: 400 }
        );
      }
      // 4.4.3-b: Validasi bentrok slot berdasarkan total durasi layanan
      if (hasSlotConflict(db.bookings, date, startTime, totalDuration)) {
        return NextResponse.json(
          {
            error: `Slot pukul ${startTime} (${totalDuration} menit) bentrok dengan jadwal lain atau di luar jam operasional (09:00–21:00).`,
          },
          { status: 409 }
        );
      }
      endTime = minutesToTime(timeToMinutes(startTime) + totalDuration);
    }

    const customerName = String(
      body.customerName || session?.name || 'Pelanggan AlgoBarber'
    ).trim();
    const customerPhone = String(body.customerPhone || '081200000000').trim();
    const paymentMethod: PaymentMethod = body.paymentMethod || (isWalkIn ? 'Tunai' : 'QRIS');

    const newBooking: Booking = {
      id: `bkg-${crypto.randomUUID().slice(0, 8)}`,
      bookingCode: `AB-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: isWalkIn ? null : session?.userId ?? null,
      customerName: isWalkIn && !customerName.includes('Walk-in')
        ? `${customerName} (Walk-in)`
        : customerName,
      customerPhone,
      source: isWalkIn ? 'walk-in' : 'online',
      serviceIds: selectedServices.map((s) => s.id),
      services: selectedServices.map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        durationMinutes: s.durationMinutes,
      })),
      totalDuration,
      totalPrice,
      date,
      startTime,
      endTime,
      status: isWalkIn && body.startNow ? 'dilayani' : 'menunggu',
      lateQueueCount: 0,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'Tunai'
          ? 'belum_bayar'
          : body.markPaid
          ? 'menunggu_verifikasi'
          : 'belum_bayar',
      aiStyleNote: body.aiStyleNote ? String(body.aiStyleNote) : undefined,
      createdAt: new Date().toISOString(),
    };

    db.bookings.push(newBooking);
    writeDb(db);

    const queueStats = calculateQueueStats(db.bookings, getTodayIsoDate());
    return NextResponse.json({ booking: newBooking, queueStats }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat booking.' },
      { status: 500 }
    );
  }
}
