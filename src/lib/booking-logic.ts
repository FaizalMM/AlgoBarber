import type { Booking, CrowdLevel, QueueStats, Service } from './types';

export const OPEN_HOUR_MIN = 9 * 60; // 09:00
export const CLOSE_HOUR_MIN = 21 * 60; // 21:00
export const SLOT_STEP_MIN = 30;
export const MAX_LATE_QUEUES = 2; // 4.4.2-c: Pembatalan langsung bila terlambat melebihi 2 antrean

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    throw new Error(`Invalid time format: ${time}`);
  }
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function calculateServicesTotals(services: Service[]): {
  totalPrice: number;
  totalDuration: number;
} {
  return services.reduce(
    (acc, svc) => ({
      totalPrice: acc.totalPrice + svc.price,
      totalDuration: acc.totalDuration + svc.durationMinutes,
    }),
    { totalPrice: 0, totalDuration: 0 }
  );
}

/**
 * 4.4.3-b: Validasi bentrok slot dari total durasi layanan (single-queue barbershop).
 */
export function hasSlotConflict(
  existingBookings: Booking[],
  date: string,
  startTime: string,
  durationMinutes: number,
  excludeBookingId?: string
): boolean {
  const newStart = timeToMinutes(startTime);
  const newEnd = newStart + durationMinutes;

  if (newStart < OPEN_HOUR_MIN || newEnd > CLOSE_HOUR_MIN) {
    return true;
  }

  return existingBookings.some((booking) => {
    if (booking.id === excludeBookingId) return false;
    if (booking.date !== date) return false;
    if (booking.status === 'dibatalkan' || booking.status === 'selesai') return false;

    const existingStart = timeToMinutes(booking.startTime);
    const existingEnd = timeToMinutes(booking.endTime);

    return newStart < existingEnd && newEnd > existingStart;
  });
}

export interface SlotAvailability {
  time: string;
  endTime: string;
  available: boolean;
  reason?: string;
}

/**
 * 4.4.3-a: Kalender ketersediaan slot satu antrean.
 */
export function getDaySlotAvailability(
  existingBookings: Booking[],
  date: string,
  durationMinutes: number
): SlotAvailability[] {
  const slots: SlotAvailability[] = [];
  const safeDuration = Math.max(durationMinutes, 30);

  for (let start = OPEN_HOUR_MIN; start + safeDuration <= CLOSE_HOUR_MIN; start += SLOT_STEP_MIN) {
    const time = minutesToTime(start);
    const endTime = minutesToTime(start + safeDuration);
    const conflict = hasSlotConflict(existingBookings, date, time, safeDuration);

    slots.push({
      time,
      endTime,
      available: !conflict,
      reason: conflict ? 'Bentrok dengan antrean lain' : undefined,
    });
  }

  return slots;
}

/**
 * Find next open start time on a date for quick walk-in entry (4.5.1-a).
 */
export function findNextAvailableWalkInSlot(
  existingBookings: Booking[],
  date: string,
  durationMinutes: number,
  preferredStartMin?: number
): { startTime: string; endTime: string } | null {
  const baseMin = Math.max(OPEN_HOUR_MIN, preferredStartMin ?? OPEN_HOUR_MIN);
  const roundedStart = Math.ceil(baseMin / 15) * 15;

  for (let start = roundedStart; start + durationMinutes <= CLOSE_HOUR_MIN; start += 15) {
    const startTime = minutesToTime(start);
    if (!hasSlotConflict(existingBookings, date, startTime, durationMinutes)) {
      return {
        startTime,
        endTime: minutesToTime(start + durationMinutes),
      };
    }
  }
  return null;
}

/**
 * 4.5.2-a & 4.5.2-b: Estimasi waktu tunggu & indikator keramaian.
 */
export function calculateQueueStats(bookings: Booking[], todayDate: string): QueueStats {
  const todayBookings = bookings.filter((b) => b.date === todayDate);
  const active = todayBookings.filter(
    (b) => b.status === 'menunggu' || b.status === 'dilayani'
  );
  const serving = active.filter((b) => b.status === 'dilayani');
  const waiting = active.filter((b) => b.status === 'menunggu');

  // Estimated wait = 50% of currently serving duration + full duration of waiting queue
  const servingRemaining = serving.reduce(
    (sum, b) => sum + Math.round(b.totalDuration * 0.5),
    0
  );
  const waitingDuration = waiting.reduce((sum, b) => sum + b.totalDuration, 0);
  const estimatedWaitMinutes = servingRemaining + waitingDuration;

  let crowdLevel: CrowdLevel = 'Sepi';
  if (estimatedWaitMinutes > 75 || active.length >= 4) {
    crowdLevel = 'Ramai';
  } else if (estimatedWaitMinutes >= 30 || active.length >= 2) {
    crowdLevel = 'Sedang';
  }

  const todayRevenue = todayBookings
    .filter((b) => b.status !== 'dibatalkan' && b.paymentStatus === 'lunas')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  return {
    activeCount: active.length,
    servingCount: serving.length,
    waitingCount: waiting.length,
    estimatedWaitMinutes,
    crowdLevel,
    todayBookingsCount: todayBookings.filter((b) => b.status !== 'dibatalkan').length,
    todayRevenue,
  };
}

/**
 * 4.4.2-c: Pembatalan langsung bila pelanggan terlambat melebihi 2 antrean.
 */
export function shouldAutoCancelForLateness(lateQueueCount: number): boolean {
  return lateQueueCount > MAX_LATE_QUEUES;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}
