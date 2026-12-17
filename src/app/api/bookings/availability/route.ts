import { NextResponse } from 'next/server';
import { getDaySlotAvailability, getTodayIsoDate } from '@/lib/booking-logic';
import { readDb } from '@/lib/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || getTodayIsoDate();
  const duration = Number(searchParams.get('duration') || 45);
  const db = readDb();

  const slots = getDaySlotAvailability(db.bookings, date, duration);
  return NextResponse.json({ date, duration, slots });
}
