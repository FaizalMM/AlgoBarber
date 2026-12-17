'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Plus,
  Scissors,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { BarberLogo } from '@/components/Navbar';
import { formatRupiah, getTodayIsoDate } from '@/lib/booking-logic';
import type {
  Booking,
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
  QueueStats,
  Service,
} from '@/lib/types';

type AdminTab = 'overview' | 'services' | 'payments' | 'analytics';

export default function AdminDashboardPage() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate());
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState('svc-precision-cut');
  const [walkInStartNow, setWalkInStartNow] = useState(false);
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);

  const [showNewService, setShowNewService] = useState(false);
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcCategory, setNewSvcCategory] = useState<Service['category']>('Haircut');
  const [newSvcPrice, setNewSvcPrice] = useState('85000');
  const [newSvcDuration, setNewSvcDuration] = useState('45');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bkgRes, svcRes] = await Promise.all([
        fetch('/api/bookings', { cache: 'no-store' }),
        fetch('/api/services?all=true', { cache: 'no-store' }),
      ]);
      if (bkgRes.ok) {
        const bData = await bkgRes.json();
        setBookings(bData.bookings || []);
        setQueueStats(bData.queueStats ?? null);
      }
      if (svcRes.ok) {
        const sData = await svcRes.json();
        setServices(sData.services || []);
        if (sData.services?.length > 0) {
          setWalkInServiceId((prev) =>
            sData.services.some((s: Service) => s.id === prev && s.isActive)
              ? prev
              : sData.services[0].id
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    }
  }, [user, loadAll]);

  const handleQuickAdminDemoLogin = async () => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@algobarber.id',
        password: 'admin123',
      }),
    });
    if (res.ok) {
      await refreshUser();
    }
  };

  const updateBooking = async (
    id: string,
    patch: {
      status?: BookingStatus;
      lateQueueCount?: number;
      paymentStatus?: PaymentStatus;
      paymentMethod?: PaymentMethod;
      cancelReason?: string;
    },
    successMsg: string
  ) => {
    setFeedback(null);
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback({ type: 'ok', text: successMsg });
      setQueueStats(data.queueStats ?? null);
      await loadAll();
    } else {
      setFeedback({ type: 'err', text: data.error || 'Gagal memperbarui antrean.' });
    }
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!walkInName.trim()) {
      setFeedback({ type: 'err', text: 'Nama pelanggan walk-in wajib diisi.' });
      return;
    }
    setWalkInSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'walk-in',
          serviceIds: [walkInServiceId],
          date: selectedDate,
          customerName: walkInName,
          customerPhone: walkInPhone || '-',
          paymentMethod: 'Tunai',
          startNow: walkInStartNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Gagal mencatat walk-in.' });
        return;
      }
      setWalkInName('');
      setWalkInPhone('');
      setFeedback({
        type: 'ok',
        text: `Walk-in ${data.booking.customerName} dijadwalkan pada ${data.booking.startTime}–${data.booking.endTime}.`,
      });
      await loadAll();
    } finally {
      setWalkInSubmitting(false);
    }
  };

  const handleToggleService = async (svc: Service) => {
    const res = await fetch(`/api/services/${svc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    if (res.ok) {
      setFeedback({
        type: 'ok',
        text: `Status layanan "${svc.name}" diperbarui.`,
      });
      await loadAll();
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newSvcName,
        category: newSvcCategory,
        price: Number(newSvcPrice),
        durationMinutes: Number(newSvcDuration),
      }),
    });
    if (res.ok) {
      setNewSvcName('');
      setShowNewService(false);
      setFeedback({ type: 'ok', text: 'Layanan baru ditambahkan.' });
      await loadAll();
    }
  };

  const handleDeleteService = async (svc: Service) => {
    const res = await fetch(`/api/services/${svc.id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback({ type: 'ok', text: `Layanan "${svc.name}" dihapus.` });
      await loadAll();
    }
  };

  const filteredBookings = useMemo(
    () => bookings.filter((b) => b.date === selectedDate),
    [bookings, selectedDate]
  );

  const analytics = useMemo(() => {
    const valid = bookings.filter((b) => b.status !== 'dibatalkan');
    const paid = valid.filter((b) => b.paymentStatus === 'lunas');
    const totalRevenue = paid.reduce((s, b) => s + b.totalPrice, 0);
    const byMethod: Record<PaymentMethod, number> = {
      QRIS: 0,
      'Transfer Bank': 0,
      'E-Wallet': 0,
      Tunai: 0,
    };
    valid.forEach((b) => {
      byMethod[b.paymentMethod] = (byMethod[b.paymentMethod] || 0) + 1;
    });
    return {
      totalBookings: bookings.length,
      totalRevenue,
      byMethod,
    };
  }, [bookings]);

  if (!authLoading && (!user || user.role !== 'admin')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9f7] p-4">
        <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-7 text-center">
          <h1 className="text-lg font-semibold text-zinc-900">Panel Admin Barber</h1>
          <p className="mt-1.5 text-xs text-zinc-500">
            Masuk dengan akun admin untuk mengelola antrean, walk-in, dan pembayaran.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleQuickAdminDemoLogin}
              className="rounded-lg bg-zinc-900 py-2.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Masuk Demo Admin
            </button>
            <Link
              href="/login"
              className="rounded-lg border border-stone-200 py-2.5 text-xs font-medium text-zinc-700 hover:border-zinc-900"
            >
              Halaman Login
            </Link>
            <Link
              href="/"
              className="mt-2 text-xs text-zinc-400 hover:text-zinc-900"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const crowdDot =
    queueStats?.crowdLevel === 'Ramai'
      ? 'bg-red-500'
      : queueStats?.crowdLevel === 'Sedang'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="flex min-h-screen bg-[#faf9f7]">
      {/* Slim Light Sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col justify-between border-r border-stone-200 bg-white p-4 lg:flex">
        <div>
          <Link href="/" className="block px-2 py-1">
            <BarberLogo />
          </Link>

          <nav className="mt-6 space-y-1">
            {[
              { id: 'overview', label: 'Antrean', icon: LayoutDashboard },
              { id: 'services', label: 'Layanan', icon: Scissors },
              { id: 'payments', label: 'Pembayaran', icon: CreditCard },
              { id: 'analytics', label: 'Analitik', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-stone-100 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-stone-100 pt-3">
          <div className="px-2 text-xs">
            <p className="font-medium text-zinc-900 truncate">{user?.name}</p>
            <p className="text-[11px] text-zinc-400">Admin</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="flex-1 rounded-lg border border-stone-200 py-1.5 text-center text-xs text-zinc-700 hover:border-zinc-900"
            >
              Situs Utama
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-stone-200 p-1.5 text-zinc-500 hover:text-zinc-900"
              title="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1">
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-semibold text-zinc-900">
              {tab === 'overview' && 'Antrean & Operasional'}
              {tab === 'services' && 'Kelola Layanan'}
              {tab === 'payments' && 'Pembayaran'}
              {tab === 'analytics' && 'Analitik'}
            </h1>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
                <span className={`h-2 w-2 rounded-full ${crowdDot}`} />
                {queueStats?.crowdLevel ?? 'Sepi'}
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-900"
              />
            </div>
          </div>

          {/* Mobile Tab Bar */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto lg:hidden">
            {(
              [
                ['overview', 'Antrean'],
                ['services', 'Layanan'],
                ['payments', 'Pembayaran'],
                ['analytics', 'Analitik'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  tab === id
                    ? 'bg-zinc-900 text-white'
                    : 'bg-stone-100 text-zinc-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-8">
          {feedback && (
            <div
              className={`mb-5 rounded-lg border px-3.5 py-2.5 text-xs ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Clean 4-Metric Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-zinc-500">Reservasi Hari Ini</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
                {queueStats?.todayBookingsCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-zinc-500">Antrean Aktif</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
                {queueStats?.activeCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-zinc-500">Estimasi Tunggu</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
                {queueStats?.estimatedWaitMinutes ?? 0} mnt
              </p>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-zinc-500">Pendapatan Lunas</p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">
                {formatRupiah(queueStats?.todayRevenue ?? 0)}
              </p>
            </div>
          </div>

          {/* TAB 1: ANTREAN */}
          {tab === 'overview' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h2 className="text-sm font-semibold text-zinc-900">
                      Jadwal {selectedDate}
                    </h2>
                    <span className="text-xs text-zinc-400">
                      {filteredBookings.length} booking
                    </span>
                  </div>

                  {loading ? (
                    <p className="py-8 text-center text-xs text-zinc-500">
                      Memuat jadwal...
                    </p>
                  ) : filteredBookings.length === 0 ? (
                    <p className="py-8 text-center text-xs text-zinc-400">
                      Belum ada jadwal pada tanggal {selectedDate}.
                    </p>
                  ) : (
                    <div className="divide-y divide-stone-100">
                      {filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-start justify-between gap-3 py-4"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-semibold text-zinc-900 tabular-nums">
                                {b.startTime}–{b.endTime}
                              </span>
                              <span className="font-medium text-zinc-900">
                                {b.customerName}
                              </span>
                              <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-zinc-500 uppercase">
                                {b.source}
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-medium capitalize ${
                                  b.status === 'dilayani'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : b.status === 'menunggu'
                                    ? 'bg-amber-50 text-amber-800'
                                    : b.status === 'dibatalkan'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-stone-100 text-zinc-600'
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-500">
                              {b.services.map((s) => s.name).join(' + ')} ·{' '}
                              {b.totalDuration} mnt ·{' '}
                              <span className="tabular-nums">
                                {formatRupiah(b.totalPrice)}
                              </span>
                            </p>
                            {b.lateQueueCount > 0 && b.status === 'menunggu' && (
                              <p className="mt-1 text-[11px] text-amber-700">
                                Terlambat {b.lateQueueCount} antrean (maks 2)
                              </p>
                            )}
                            {b.cancelReason && (
                              <p className="mt-1 text-[11px] text-red-600">
                                {b.cancelReason}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {b.status === 'menunggu' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBooking(
                                      b.id,
                                      { status: 'dilayani' },
                                      `${b.customerName} sedang dilayani.`
                                    )
                                  }
                                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-white"
                                >
                                  Layani
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextLate = b.lateQueueCount + 1;
                                    updateBooking(
                                      b.id,
                                      { lateQueueCount: nextLate },
                                      nextLate > 2
                                        ? `${b.customerName} dibatalkan otomatis karena telat >2 antrean.`
                                        : `Telat dicatat (${nextLate} antrean).`
                                    );
                                  }}
                                  className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] text-zinc-700 hover:border-zinc-900"
                                >
                                  +1 Telat
                                </button>
                              </>
                            )}

                            {b.status === 'dilayani' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBooking(
                                    b.id,
                                    { status: 'selesai', paymentStatus: 'lunas' },
                                    `${b.customerName} selesai & lunas.`
                                  )
                                }
                                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-medium text-white"
                              >
                                Selesai & Lunas
                              </button>
                            )}

                            {(b.status === 'menunggu' || b.status === 'dilayani') && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBooking(
                                    b.id,
                                    {
                                      status: 'dibatalkan',
                                      cancelReason: 'Dibatalkan oleh admin.',
                                    },
                                    `Booking ${b.bookingCode} dibatalkan.`
                                  )
                                }
                                className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-[11px] text-red-600 hover:bg-red-50"
                              >
                                Batal
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Compact Walk-in Form */}
              <div className="lg:col-span-4">
                <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Tambah Walk-in
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Slot otomatis mengikuti jadwal kosong terdekat.
                  </p>

                  <form onSubmit={handleWalkInSubmit} className="mt-4 space-y-3">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-600">Nama</label>
                      <input
                        type="text"
                        required
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                        placeholder="Nama pelanggan"
                        className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-600">
                        No. HP (opsional)
                      </label>
                      <input
                        type="tel"
                        value={walkInPhone}
                        onChange={(e) => setWalkInPhone(e.target.value)}
                        placeholder="0812..."
                        className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-600">Layanan</label>
                      <select
                        value={walkInServiceId}
                        onChange={(e) => setWalkInServiceId(e.target.value)}
                        className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none focus:border-zinc-900"
                      >
                        {services
                          .filter((s) => s.isActive)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.durationMinutes} mnt · {formatRupiah(s.price)})
                            </option>
                          ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-zinc-700">
                      <input
                        type="checkbox"
                        checked={walkInStartNow}
                        onChange={(e) => setWalkInStartNow(e.target.checked)}
                        className="h-3.5 w-3.5 accent-zinc-900"
                      />
                      Layani sekarang
                    </label>
                    <button
                      type="submit"
                      disabled={walkInSubmitting}
                      className="w-full rounded-lg bg-zinc-900 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                    >
                      {walkInSubmitting ? 'Menyimpan...' : 'Catat Walk-in'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LAYANAN */}
          {tab === 'services' && (
            <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="text-sm font-semibold text-zinc-900">Daftar Layanan</h2>
                <button
                  type="button"
                  onClick={() => setShowNewService((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah
                </button>
              </div>

              {showNewService && (
                <form
                  onSubmit={handleCreateService}
                  className="mt-4 grid gap-2.5 rounded-lg border border-stone-200 bg-[#faf9f7] p-3.5 sm:grid-cols-5"
                >
                  <input
                    type="text"
                    required
                    value={newSvcName}
                    onChange={(e) => setNewSvcName(e.target.value)}
                    placeholder="Nama layanan"
                    className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs sm:col-span-2"
                  />
                  <select
                    value={newSvcCategory}
                    onChange={(e) =>
                      setNewSvcCategory(e.target.value as Service['category'])
                    }
                    className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="Haircut">Haircut</option>
                    <option value="Beard">Beard</option>
                    <option value="Package">Package</option>
                    <option value="Treatment">Treatment</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={newSvcPrice}
                    onChange={(e) => setNewSvcPrice(e.target.value)}
                    placeholder="Harga"
                    className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      value={newSvcDuration}
                      onChange={(e) => setNewSvcDuration(e.target.value)}
                      placeholder="Menit"
                      className="w-16 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-zinc-900 text-xs font-medium text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-100 text-zinc-400">
                      <th className="py-2.5 pr-4 font-medium">Layanan</th>
                      <th className="py-2.5 pr-4 font-medium">Kategori</th>
                      <th className="py-2.5 pr-4 font-medium">Durasi</th>
                      <th className="py-2.5 pr-4 font-medium">Tarif</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 text-right font-medium">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {services.map((svc) => (
                      <tr key={svc.id}>
                        <td className="py-3 pr-4 font-medium text-zinc-900">
                          {svc.name}
                        </td>
                        <td className="py-3 pr-4 text-zinc-500">{svc.category}</td>
                        <td className="py-3 pr-4 text-zinc-600 tabular-nums">
                          {svc.durationMinutes} mnt
                        </td>
                        <td className="py-3 pr-4 font-medium text-zinc-900 tabular-nums">
                          {formatRupiah(svc.price)}
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => handleToggleService(svc)}
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              svc.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-stone-100 text-zinc-500'
                            }`}
                          >
                            {svc.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc)}
                            className="rounded p-1 text-zinc-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PEMBAYARAN */}
          {tab === 'payments' && (
            <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-zinc-900">
                Verifikasi Pembayaran
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-100 text-zinc-400">
                      <th className="py-2.5 pr-4 font-medium">Kode & Pelanggan</th>
                      <th className="py-2.5 pr-4 font-medium">Jadwal</th>
                      <th className="py-2.5 pr-4 font-medium">Nominal</th>
                      <th className="py-2.5 pr-4 font-medium">Metode</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-zinc-900">{b.bookingCode}</p>
                          <p className="text-zinc-500">{b.customerName}</p>
                        </td>
                        <td className="py-3 pr-4 text-zinc-600 tabular-nums">
                          {b.date} · {b.startTime}
                        </td>
                        <td className="py-3 pr-4 font-medium text-zinc-900 tabular-nums">
                          {formatRupiah(b.totalPrice)}
                        </td>
                        <td className="py-3 pr-4 text-zinc-600">{b.paymentMethod}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${
                              b.paymentStatus === 'lunas'
                                ? 'bg-emerald-50 text-emerald-700'
                                : b.paymentStatus === 'menunggu_verifikasi'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-stone-100 text-zinc-600'
                            }`}
                          >
                            {b.paymentStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {b.paymentStatus !== 'lunas' ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(
                                  b.id,
                                  { paymentStatus: 'lunas' },
                                  `Pembayaran ${b.bookingCode} ditandai Lunas.`
                                )
                              }
                              className="rounded-lg bg-zinc-900 px-3 py-1 text-[11px] font-medium text-white"
                            >
                              Tandai Lunas
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(
                                  b.id,
                                  { paymentStatus: 'belum_bayar' },
                                  `Pembayaran ${b.bookingCode} direset.`
                                )
                              }
                              className="rounded-lg border border-stone-200 px-2.5 py-1 text-[11px] text-zinc-600"
                            >
                              Reset
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: ANALITIK */}
          {tab === 'analytics' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-7">
                <h2 className="text-sm font-semibold text-zinc-900">Tren Mingguan</h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Total pendapatan lunas: {formatRupiah(analytics.totalRevenue)} (
                  {analytics.totalBookings} transaksi)
                </p>

                <div className="mt-6 flex h-44 items-end gap-3 border-b border-stone-100 pb-2">
                  {[
                    { label: 'Sen', val: 58 },
                    { label: 'Sel', val: 72 },
                    { label: 'Rab', val: 64 },
                    { label: 'Kam', val: 85 },
                    { label: 'Jum', val: 94 },
                    { label: 'Sab', val: 100 },
                    { label: 'Min', val: 88 },
                  ].map((bar) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                      <div
                        style={{ height: `${bar.val}%` }}
                        className="w-full max-w-[32px] rounded-t-md bg-zinc-900"
                      />
                      <span className="text-[11px] text-zinc-500">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-5">
                <h2 className="text-sm font-semibold text-zinc-900">
                  Metode Pembayaran
                </h2>
                <div className="mt-4 space-y-3">
                  {(Object.keys(analytics.byMethod) as PaymentMethod[]).map((method) => {
                    const count = analytics.byMethod[method];
                    const total = Math.max(
                      1,
                      Object.values(analytics.byMethod).reduce((a, b) => a + b, 0)
                    );
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={method}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-zinc-700">{method}</span>
                          <span className="font-medium text-zinc-900 tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-zinc-900"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
