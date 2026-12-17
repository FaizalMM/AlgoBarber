'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarCheck,
  Clock,
  CreditCard,
  Scissors,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { QrisCard } from '@/components/QrisCard';
import { formatRupiah } from '@/lib/booking-logic';
import type { Booking, QueueStats } from '@/lib/types';

export default function CustomerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrisBooking, setQrisBooking] = useState<Booking | null>(null);
  const [actionMessage, setActionMessage] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
        setQueueStats(data.queueStats ?? null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelBooking = async (booking: Booking) => {
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'dibatalkan',
        cancelReason: 'Dibatalkan pelanggan melalui dashboard.',
      }),
    });
    if (res.ok) {
      setActionMessage(
        `Booking ${booking.bookingCode} dibatalkan. Slot ${booking.startTime} kini terbuka kembali.`
      );
      await loadData();
    }
  };

  const handleConfirmPayment = async (booking: Booking) => {
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentMethod: 'QRIS',
        paymentStatus: 'menunggu_verifikasi',
      }),
    });
    if (res.ok) {
      setQrisBooking(null);
      setActionMessage(
        `Konfirmasi pembayaran ${booking.bookingCode} dikirim untuk diverifikasi kasir.`
      );
      await loadData();
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="rounded-3xl border border-[#e4ddd1] bg-white p-8 shadow-sm">
            <Scissors className="mx-auto h-10 w-10 text-[#c29b61]" />
            <h1 className="font-display mt-4 text-2xl font-bold text-[#171412]">
              Masuk ke Dashboard Pelanggan
            </h1>
            <p className="mt-2 text-xs text-[#6b6359]">
              Silakan masuk untuk melihat riwayat pemesanan, status antrean, dan pembatalan
              booking Anda.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-sm font-semibold text-white"
            >
              Masuk / Daftar Sekarang
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const activeBookings = bookings.filter(
    (b) => b.status === 'menunggu' || b.status === 'dilayani'
  );
  const completedBookings = bookings.filter((b) => b.status === 'selesai');

  const statusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'menunggu':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'dilayani':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'selesai':
        return 'bg-[#efe8dc] text-[#5c544b] border-[#d8c3a0]';
      case 'dibatalkan':
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3ec]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#a67f45] uppercase">
              Portal Pelanggan AlgoBarber
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#171412]">
              Halo, {user?.name || 'Pelanggan'}!
            </h1>
            <p className="mt-1 text-xs text-[#6b6359]">
              Pantau jadwal potong rambut Anda, estimasi antrean studio, dan status pembayaran.
            </p>
          </div>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2c2723]"
          >
            <CalendarCheck className="h-4 w-4 text-[#c29b61]" />
            Booking Jadwal Baru
          </Link>
        </div>

        {actionMessage && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            {actionMessage}
          </div>
        )}

        {/* KPI Cards matching Image 2 */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
            <p className="text-xs text-[#6b6359]">Total Pesanan</p>
            <p className="mt-1 text-3xl font-extrabold text-[#171412] tabular-nums">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
            <p className="text-xs text-[#6b6359]">Booking Aktif</p>
            <p className="mt-1 text-3xl font-extrabold text-[#a67f45] tabular-nums">
              {activeBookings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
            <p className="text-xs text-[#6b6359]">Selesai</p>
            <p className="mt-1 text-3xl font-extrabold text-[#171412] tabular-nums">
              {completedBookings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e4ddd1] bg-[#171412] p-5 text-white">
            <p className="text-xs text-[#c8bfb4]">Estimasi Tunggu Studio</p>
            <p className="mt-1 text-2xl font-extrabold text-[#c29b61] tabular-nums">
              ~{queueStats?.estimatedWaitMinutes ?? 0} Menit
            </p>
            <p className="mt-0.5 text-[11px] text-[#c8bfb4]">
              Keramaian: {queueStats?.crowdLevel ?? 'Sepi'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Bookings List */}
          <div className="space-y-4 lg:col-span-8">
            <h2 className="text-base font-bold text-[#171412]">
              Pesanan & Riwayat Booking (4.4.2-d)
            </h2>

            {loading ? (
              <div className="rounded-3xl border border-[#e4ddd1] bg-white p-8 text-center text-xs text-[#6b6359]">
                Memuat daftar pesanan...
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-3xl border border-[#e4ddd1] bg-white p-8 text-center">
                <p className="text-sm font-semibold text-[#171412]">
                  Belum ada riwayat pemesanan.
                </p>
                <Link
                  href="/booking"
                  className="mt-3 inline-block text-xs font-semibold text-[#a67f45] underline"
                >
                  Buat booking pertama Anda
                </Link>
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-3xl border border-[#e4ddd1] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#f7f3ec] px-2.5 py-1 text-xs font-extrabold text-[#171412] tabular-nums">
                          {b.bookingCode}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadge(
                            b.status
                          )}`}
                        >
                          {b.status === 'dilayani' ? 'Sedang Dilayani' : b.status}
                        </span>
                        <span className="rounded-full border border-[#e4ddd1] px-2.5 py-0.5 text-[11px] font-medium text-[#6b6359]">
                          {b.paymentMethod} · {b.paymentStatus.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold text-[#171412]">
                        {b.services.map((s) => s.name).join(' + ')}
                      </h3>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#6b6359]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#a67f45]" />
                          {b.date} · {b.startTime}–{b.endTime} WIB ({b.totalDuration} mnt)
                        </span>
                      </p>
                      {b.aiStyleNote && (
                        <p className="mt-1.5 text-xs font-medium text-[#a67f45]">
                          Catatan AI Style: {b.aiStyleNote}
                        </p>
                      )}
                      {b.cancelReason && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {b.cancelReason}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#171412] tabular-nums">
                        {formatRupiah(b.totalPrice)}
                      </p>
                      <div className="mt-3 flex flex-wrap justify-end gap-2">
                        {b.status === 'menunggu' &&
                          b.paymentStatus === 'belum_bayar' && (
                            <button
                              type="button"
                              onClick={() => setQrisBooking(b)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#171412] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2c2723]"
                            >
                              <CreditCard className="h-3.5 w-3.5 text-[#c29b61]" />
                              Bayar QRIS
                            </button>
                          )}
                        {(b.status === 'menunggu' || b.status === 'dilayani') && (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Batalkan Slot
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Promo Card matching Image 2 */}
          <div className="space-y-4 lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-[#e4ddd1] bg-[#171412] text-white">
              <img
                src="/images/sample-oval.jpg"
                alt="Simulasi Gaya Rambut AI"
                className="h-48 w-full object-cover object-top"
              />
              <div className="p-6">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#c29b61] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Face-Shape Analysis
                </span>
                <h3 className="font-display mt-1.5 text-xl font-bold">
                  Simulasi Gaya Rambut dengan AI
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#cfc6ba]">
                  Ketahui bentuk wajah Anda dan dapatkan rekomendasi gaya rambut dengan tingkat
                  kecocokan tertinggi. Pemrosesan berlangsung lokal di browser.
                </p>
                <Link
                  href="/ai-hairstyle"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c29b61] px-4 py-2.5 text-xs font-bold text-[#171412] hover:bg-[#d2ad74]"
                >
                  Coba Sekarang
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* QRIS Payment Modal */}
      {qrisBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#e4ddd1] bg-[#f7f3ec] p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-[#171412]">
              Pembayaran {qrisBooking.bookingCode}
            </h3>
            <p className="mt-1 text-xs text-[#6b6359]">
              Scan QRIS berikut dan klik konfirmasi setelah pembayaran berhasil.
            </p>
            <div className="mt-4">
              <QrisCard
                amount={qrisBooking.totalPrice}
                bookingCode={qrisBooking.bookingCode}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQrisBooking(null)}
                className="rounded-xl border border-[#d6ccbc] bg-white px-4 py-2 text-xs font-semibold text-[#171412]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleConfirmPayment(qrisBooking)}
                className="rounded-xl bg-[#171412] px-4 py-2 text-xs font-semibold text-white"
              >
                Sudah Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
