'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';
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
        `Booking ${booking.bookingCode} dibatalkan. Slot ${booking.startTime} telah dibuka kembali.`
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
        `Konfirmasi pembayaran ${booking.bookingCode} telah dikirim.`
      );
      await loadData();
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <div className="rounded-xl border border-stone-200 bg-white p-8">
            <h1 className="text-xl font-semibold text-zinc-900">
              Masuk untuk Melihat Pesanan
            </h1>
            <p className="mt-2 text-xs text-zinc-500">
              Lihat riwayat booking, estimasi antrean, dan kelola jadwal Anda.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white"
            >
              Masuk / Daftar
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

  const statusText = (status: Booking['status']) => {
    switch (status) {
      case 'menunggu':
        return 'bg-amber-50 text-amber-800';
      case 'dilayani':
        return 'bg-emerald-50 text-emerald-700';
      case 'selesai':
        return 'bg-stone-100 text-zinc-600';
      case 'dibatalkan':
        return 'bg-red-50 text-red-700';
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
              Halo, {user?.name || 'Pelanggan'}
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              Estimasi antrean studio saat ini ~{queueStats?.estimatedWaitMinutes ?? 0} menit (
              {queueStats?.crowdLevel ?? 'Sepi'}).
            </p>
          </div>
          <Link
            href="/booking"
            className="w-fit rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
          >
            + Booking Baru
          </Link>
        </div>

        {actionMessage && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            {actionMessage}
          </div>
        )}

        {/* Minimal Summary Strip */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-zinc-500">Total Pesanan</p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-zinc-500">Aktif</p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
              {activeBookings.length}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-zinc-500">Selesai</p>
            <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
              {completedBookings.length}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <h2 className="text-sm font-semibold text-zinc-900">Riwayat & Jadwal</h2>

            {loading ? (
              <p className="py-8 text-center text-xs text-zinc-500">Memuat data...</p>
            ) : bookings.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
                <p className="text-sm text-zinc-700">Belum ada pemesanan.</p>
                <Link
                  href="/booking"
                  className="mt-2 inline-block text-xs font-medium text-zinc-900 underline"
                >
                  Buat booking sekarang
                </Link>
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-stone-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-zinc-900 tabular-nums">
                          {b.bookingCode}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${statusText(
                            b.status
                          )}`}
                        >
                          {b.status === 'dilayani' ? 'Dilayani' : b.status}
                        </span>
                        <span className="text-zinc-400">
                          {b.paymentMethod} · {b.paymentStatus.replace('_', ' ')}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm font-medium text-zinc-900">
                        {b.services.map((s) => s.name).join(' + ')}
                      </p>

                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="h-3.5 w-3.5 text-zinc-400" />
                        {b.date} · {b.startTime}–{b.endTime} ({b.totalDuration} mnt)
                      </p>

                      {b.aiStyleNote && (
                        <p className="mt-1 text-xs text-zinc-500">
                          Gaya: {b.aiStyleNote}
                        </p>
                      )}
                      {b.cancelReason && (
                        <p className="mt-1 text-xs text-red-600">{b.cancelReason}</p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-zinc-900 tabular-nums">
                        {formatRupiah(b.totalPrice)}
                      </p>
                      <div className="mt-2.5 flex justify-end gap-2">
                        {b.status === 'menunggu' && b.paymentStatus === 'belum_bayar' && (
                          <button
                            type="button"
                            onClick={() => setQrisBooking(b)}
                            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white"
                          >
                            Bayar QRIS
                          </button>
                        )}
                        {(b.status === 'menunggu' || b.status === 'dilayani') && (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b)}
                            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <img
                src="/images/sample-oval.jpg"
                alt="AI Face Scan"
                className="h-40 w-full rounded-lg object-cover object-top"
              />
              <h3 className="mt-3.5 text-sm font-semibold text-zinc-900">
                Coba Simulasi Gaya Rambut
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Temukan potongan rambut yang paling cocok dengan proporsi wajah Anda.
              </p>
              <Link
                href="/ai-hairstyle"
                className="mt-3.5 block w-full rounded-lg border border-stone-300 py-2 text-center text-xs font-medium text-zinc-900 hover:border-zinc-900"
              >
                Buka AI Face Scan
              </Link>
            </div>
          </div>
        </div>
      </main>

      {qrisBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-5 shadow-xl">
            <h3 className="text-base font-semibold text-zinc-900">
              Pembayaran {qrisBooking.bookingCode}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Scan kode QRIS lalu konfirmasi pembayaran Anda.
            </p>
            <div className="mt-4">
              <QrisCard
                amount={qrisBooking.totalPrice}
                bookingCode={qrisBooking.bookingCode}
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQrisBooking(null)}
                className="rounded-lg border border-stone-200 px-3.5 py-2 text-xs font-medium text-zinc-700"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleConfirmPayment(qrisBooking)}
                className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white"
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
