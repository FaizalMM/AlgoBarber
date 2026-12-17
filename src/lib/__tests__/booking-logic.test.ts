import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQueueStats,
  calculateServicesTotals,
  getDaySlotAvailability,
  hasSlotConflict,
  shouldAutoCancelForLateness,
} from '../booking-logic';
import type { Booking, Service } from '../types';

const sampleBookings: Booking[] = [
  {
    id: 'b1',
    bookingCode: 'AB-1',
    userId: 'u1',
    customerName: 'Andi',
    customerPhone: '0812',
    source: 'online',
    serviceIds: ['s1'],
    services: [{ id: 's1', name: 'Cut', price: 75000, durationMinutes: 45 }],
    totalDuration: 45,
    totalPrice: 75000,
    date: '2026-12-15',
    startTime: '10:00',
    endTime: '10:45',
    status: 'menunggu',
    lateQueueCount: 0,
    paymentMethod: 'QRIS',
    paymentStatus: 'lunas',
    createdAt: '2026-12-15T00:00:00Z',
  },
  {
    id: 'b2',
    bookingCode: 'AB-2',
    userId: 'u2',
    customerName: 'Budi',
    customerPhone: '0813',
    source: 'walk-in',
    serviceIds: ['s2'],
    services: [{ id: 's2', name: 'Beard', price: 50000, durationMinutes: 30 }],
    totalDuration: 30,
    totalPrice: 50000,
    date: '2026-12-15',
    startTime: '13:00',
    endTime: '13:30',
    status: 'dibatalkan',
    lateQueueCount: 0,
    paymentMethod: 'Tunai',
    paymentStatus: 'belum_bayar',
    createdAt: '2026-12-15T00:00:00Z',
  },
];

test('validates slot conflict considering total duration (4.4.3-b)', () => {
  // Overlaps 10:00 - 10:45
  assert.equal(hasSlotConflict(sampleBookings, '2026-12-15', '09:30', 45), true);
  assert.equal(hasSlotConflict(sampleBookings, '2026-12-15', '10:30', 30), true);
  // 11:00 does not overlap 10:00 - 10:45
  assert.equal(hasSlotConflict(sampleBookings, '2026-12-15', '11:00', 45), false);
  // Cancelled booking at 13:00 frees slot (4.4.2-b)
  assert.equal(hasSlotConflict(sampleBookings, '2026-12-15', '13:00', 30), false);
});

test('generates single-queue slot availability calendar (4.4.3-a)', () => {
  const slots = getDaySlotAvailability(sampleBookings, '2026-12-15', 45);
  const tenAm = slots.find((s) => s.time === '10:00');
  const onePm = slots.find((s) => s.time === '13:00');
  assert.equal(tenAm?.available, false);
  assert.equal(onePm?.available, true);
});

test('auto-cancels only when late by more than 2 queues (4.4.2-c)', () => {
  assert.equal(shouldAutoCancelForLateness(1), false);
  assert.equal(shouldAutoCancelForLateness(2), false);
  assert.equal(shouldAutoCancelForLateness(3), true);
});

test('calculates multi-service totals and queue wait estimates (4.4.2-a, 4.5.2)', () => {
  const services: Service[] = [
    {
      id: 's1',
      name: 'Cut',
      category: 'Haircut',
      description: '',
      price: 75000,
      durationMinutes: 45,
      image: '',
      features: [],
      isActive: true,
    },
    {
      id: 's2',
      name: 'Beard',
      category: 'Beard',
      description: '',
      price: 50000,
      durationMinutes: 30,
      image: '',
      features: [],
      isActive: true,
    },
  ];
  const totals = calculateServicesTotals(services);
  assert.equal(totals.totalPrice, 125000);
  assert.equal(totals.totalDuration, 75);

  const stats = calculateQueueStats(sampleBookings, '2026-12-15');
  assert.equal(stats.activeCount, 1);
  assert.equal(stats.estimatedWaitMinutes, 45);
  assert.equal(stats.crowdLevel, 'Sedang');
  assert.equal(stats.todayRevenue, 75000);
});
