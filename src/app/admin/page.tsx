'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Plus,
  Scissors,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  XCircle,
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

  // Quick Walk-in Form State (4.5.3-b)
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInServiceId, setWalkInServiceId] = useState('svc-precision-cut');
  const [walkInStartNow, setWalkInStartNow] = useState(false);
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);

  // New Service Form State (Kelola Layanan)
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
        text: `Walk-in ${data.booking.customerName} dicatat pada slot ${data.booking.startTime}–${data.booking.endTime}.`,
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
      setFeedback({ type: 'ok', text: 'Layanan baru berhasil ditambahkan.' });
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

  // Analytics metrics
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
      completedCount: bookings.filter((b) => b.status === 'selesai').length,
      totalRevenue,
      byMethod,
    };
  }, [bookings]);

  if (!authLoading && (!user || user.role !== 'admin')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171412] p-4 text-[#f7f3ec]">
        <div className="w-full max-w-md rounded-3xl border border-[#2f2924] bg-[#211d19] p-8 text-center shadow-2xl">
          <ShieldCheck className="mx-auto h-11 w-11 text-[#c29b61]" />
          <h1 className="font-display mt-4 text-2xl font-bold">
            Akses Admin / Tukang Cukur
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#bfb5a8]">
            Halaman operasional antrean, pencatatan walk-in, dan verifikasi pembayaran
            khusus untuk peran Admin (4.2.1-b).
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleQuickAdminDemoLogin}
              className="rounded-xl bg-[#c29b61] px-5 py-3 text-xs font-bold text-[#171412] hover:bg-[#d2ad74]"
            >
              Masuk Cepat Demo Admin (admin@algobarber.id)
            </button>
            <Link
              href="/login"
              className="rounded-xl border border-[#3a332d] px-5 py-3 text-xs font-semibold text-[#e5ddd2] hover:bg-[#2b2622]"
            >
              Ke Halaman Login
            </Link>
            <Link
              href="/"
              className="mt-1 text-xs text-[#8f867b] underline hover:text-white"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const crowdColor =
    queueStats?.crowdLevel === 'Ramai'
      ? 'bg-red-100 text-red-700 border-red-200'
      : queueStats?.crowdLevel === 'Sedang'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200';

  return (
    <div className="flex min-h-screen bg-[#f7f3ec]">
      {/* Dark Charcoal Sidebar matching Image 1 & 2 */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#171412] p-5 text-[#e5ddd2] lg:flex">
        <div>
          <Link href="/" className="block px-1">
            <BarberLogo dark />
          </Link>

          <nav className="mt-8 space-y-1.5">
            {[
              { id: 'overview', label: 'Overview & Antrean', icon: LayoutDashboard },
              { id: 'services', label: 'Kelola Layanan', icon: Scissors },
              { id: 'payments', label: 'Status Pembayaran', icon: CreditCard },
              { id: 'analytics', label: 'Laporan & Analitik', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#c29b61] text-[#171412]'
                      : 'text-[#c2b8ac] hover:bg-[#24201c] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#2c2621] pt-4">
          <div className="rounded-xl bg-[#221e1a] p-3 text-xs">
            <p className="font-bold text-white">{user?.name}</p>
            <p className="text-[11px] text-[#a67f45]">Role: Admin / Barber</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex-1 rounded-xl border border-[#36302a] py-2 text-center text-xs font-semibold hover:bg-[#24201c]"
            >
              Situs Utama
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center rounded-xl border border-[#36302a] px-3 py-2 text-xs hover:bg-[#24201c]"
              title="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#e4ddd1] bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#a67f45] uppercase">
                AlgoBarber Operational Command
              </p>
              <h1 className="font-display text-xl font-bold text-[#171412]">
                {tab === 'overview' && 'Operasional Barbershop & Antrean'}
                {tab === 'services' && 'Kelola Layanan & Tarif'}
                {tab === 'payments' && 'Verifikasi & Status Pembayaran'}
                {tab === 'analytics' && 'Laporan & Analitik Bisnis'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${crowdColor}`}
              >
                <Users className="h-3.5 w-3.5" />
                Keramaian: {queueStats?.crowdLevel ?? 'Sepi'}
              </span>
              <div className="flex items-center gap-1.5 rounded-xl border border-[#d6ccbc] bg-[#f7f3ec] px-3 py-1.5 text-xs font-semibold">
                <Calendar className="h-3.5 w-3.5 text-[#a67f45]" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent outline-none"
                />
              </div>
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
                className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                  tab === id
                    ? 'bg-[#171412] text-white'
                    : 'bg-[#f7f3ec] text-[#6b6359]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {feedback && (
            <div
              className={`mb-5 rounded-2xl border px-4 py-3 text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
              <p className="text-xs text-[#6b6359]">Reservasi Hari Ini</p>
              <p className="mt-1 text-3xl font-extrabold text-[#171412] tabular-nums">
                {queueStats?.todayBookingsCount ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
              <p className="text-xs text-[#6b6359]">Antrean Aktif</p>
              <p className="mt-1 text-3xl font-extrabold text-[#a67f45] tabular-nums">
                {queueStats?.activeCount ?? 0} Pelanggan
              </p>
            </div>
            <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5">
              <p className="text-xs text-[#6b6359]">Estimasi Waktu Tunggu (4.5.2)</p>
              <p className="mt-1 text-3xl font-extrabold text-[#171412] tabular-nums">
                ~{queueStats?.estimatedWaitMinutes ?? 0} Menit
              </p>
            </div>
            <div className="rounded-2xl border border-[#e4ddd1] bg-[#171412] p-5 text-white">
              <p className="text-xs text-[#c8bfb4]">Pendapatan Lunas Hari Ini</p>
              <p className="mt-1 text-2xl font-extrabold text-[#c29b61] tabular-nums">
                {formatRupiah(queueStats?.todayRevenue ?? 0)}
              </p>
            </div>
          </div>

          {/* TAB 1: OVERVIEW & ANTREAN */}
          {tab === 'overview' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Queue List */}
              <div className="space-y-4 lg:col-span-8">
                <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6">
                  <div className="flex items-center justify-between border-b border-[#efe8dc] pb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#171412]">
                        Daftar Antrean & Booking ({selectedDate})
                      </h2>
                      <p className="text-xs text-[#6b6359]">
                        Kelola status layanan, keterlambatan &gt;2 antrean, dan pembatalan slot.
                      </p>
                    </div>
                  </div>

                  {loading ? (
                    <p className="py-8 text-center text-xs text-[#6b6359]">
                      Memuat jadwal...
                    </p>
                  ) : filteredBookings.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#6b6359]">
                      Tidak ada jadwal booking pada tanggal {selectedDate}.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="rounded-2xl border border-[#e4ddd1] bg-[#faf8f4] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-[#171412] px-2 py-0.5 text-[11px] font-bold text-[#c29b61] tabular-nums">
                                  {b.startTime}–{b.endTime}
                                </span>
                                <span className="text-xs font-bold text-[#171412]">
                                  {b.customerName}
                                </span>
                                <span className="rounded-full border border-[#d6ccbc] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase">
                                  {b.source}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                    b.status === 'dilayani'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : b.status === 'menunggu'
                                      ? 'bg-amber-100 text-amber-800'
                                      : b.status === 'dibatalkan'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-[#e8e1d5] text-[#5c544b]'
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs text-[#5c544b]">
                                {b.services.map((s) => s.name).join(' + ')} ·{' '}
                                <strong>{b.totalDuration} mnt</strong> ·{' '}
                                <strong className="tabular-nums">
                                  {formatRupiah(b.totalPrice)}
                                </strong>
                              </p>
                              {b.lateQueueCount > 0 && b.status === 'menunggu' && (
                                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                  <AlertTriangle className="h-3 w-3" />
                                  Terlambat {b.lateQueueCount} antrean (Batas maks: 2)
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
                                        `${b.customerName} sekarang sedang dilayani.`
                                      )
                                    }
                                    className="rounded-lg bg-[#171412] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2c2723]"
                                  >
                                    Mulai Layani
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextLate = b.lateQueueCount + 1;
                                      updateBooking(
                                        b.id,
                                        { lateQueueCount: nextLate },
                                        nextLate > 2
                                          ? `${b.customerName} terlambat >2 antrean dan dibatalkan otomatis (slot bebas).`
                                          : `Keterlambatan ${b.customerName} dicatat (${nextLate} antrean).`
                                      );
                                    }}
                                    className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                                  >
                                    +1 Telat ({b.lateQueueCount})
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
                                      `Layanan ${b.customerName} selesai & ditandai Lunas.`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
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
                                        cancelReason: 'Dibatalkan oleh admin/barber.',
                                      },
                                      `Booking ${b.bookingCode} dibatalkan dan slot dibebaskan.`
                                    )
                                  }
                                  className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                                >
                                  Batalkan
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Walk-In Input matching Image 1 (4.5.3-b) */}
              <div className="lg:col-span-4">
                <div className="sticky top-24 rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#171412] text-[#c29b61]">
                      <UserPlus className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#171412]">
                        Input Walk-in Cepat (4.5.1-a)
                      </h3>
                      <p className="text-[11px] text-[#6b6359]">
                        Catat pelanggan datang langsung tanpa bentrok
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleWalkInSubmit} className="mt-4 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#3b352f]">
                        Nama Pelanggan
                      </label>
                      <input
                        type="text"
                        required
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                        placeholder="Mis. Dimas Pratama"
                        className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-3.5 py-2 text-xs outline-none focus:border-[#c29b61] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#3b352f]">
                        No. HP (Opsional)
                      </label>
                      <input
                        type="tel"
                        value={walkInPhone}
                        onChange={(e) => setWalkInPhone(e.target.value)}
                        placeholder="0812..."
                        className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-3.5 py-2 text-xs outline-none focus:border-[#c29b61] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#3b352f]">
                        Pilih Layanan
                      </label>
                      <select
                        value={walkInServiceId}
                        onChange={(e) => setWalkInServiceId(e.target.value)}
                        className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-3 py-2 text-xs outline-none focus:border-[#c29b61] focus:bg-white"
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
                    <label className="flex items-center gap-2 text-xs font-medium text-[#3b352f]">
                      <input
                        type="checkbox"
                        checked={walkInStartNow}
                        onChange={(e) => setWalkInStartNow(e.target.checked)}
                        className="h-4 w-4 accent-[#171412]"
                      />
                      Langsung layani di kursi sekarang
                    </label>
                    <button
                      type="submit"
                      disabled={walkInSubmitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171412] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2c2723] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4 text-[#c29b61]" />
                      {walkInSubmitting ? 'Menyimpan...' : 'Tambahkan ke Antrean'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KELOLA LAYANAN (Image 2) */}
          {tab === 'services' && (
            <div className="mt-6 rounded-3xl border border-[#e4ddd1] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe8dc] pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#171412]">
                    Kelola Layanan & Tarif
                  </h2>
                  <p className="text-xs text-[#6b6359]">
                    Atur layanan, harga, durasi, dan ketersediaan aktif.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewService((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#171412] px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-[#c29b61]" />
                  Tambah Layanan
                </button>
              </div>

              {showNewService && (
                <form
                  onSubmit={handleCreateService}
                  className="mt-4 grid gap-3 rounded-2xl border border-[#e4ddd1] bg-[#f7f3ec] p-4 sm:grid-cols-5"
                >
                  <input
                    type="text"
                    required
                    value={newSvcName}
                    onChange={(e) => setNewSvcName(e.target.value)}
                    placeholder="Nama layanan baru"
                    className="rounded-xl border border-[#dcd3c4] bg-white px-3 py-2 text-xs sm:col-span-2"
                  />
                  <select
                    value={newSvcCategory}
                    onChange={(e) =>
                      setNewSvcCategory(e.target.value as Service['category'])
                    }
                    className="rounded-xl border border-[#dcd3c4] bg-white px-3 py-2 text-xs"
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
                    placeholder="Harga (Rp)"
                    className="rounded-xl border border-[#dcd3c4] bg-white px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      value={newSvcDuration}
                      onChange={(e) => setNewSvcDuration(e.target.value)}
                      placeholder="Menit"
                      className="w-20 rounded-xl border border-[#dcd3c4] bg-white px-2.5 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-[#171412] px-3 py-2 text-xs font-bold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#efe8dc] text-[#6b6359]">
                      <th className="py-3 pr-4">Layanan</th>
                      <th className="py-3 pr-4">Kategori</th>
                      <th className="py-3 pr-4">Durasi</th>
                      <th className="py-3 pr-4">Harga</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efe8dc]">
                    {services.map((svc) => (
                      <tr key={svc.id}>
                        <td className="py-3.5 pr-4 font-bold text-[#171412]">
                          <div className="flex items-center gap-3">
                            <img
                              src={svc.image}
                              alt={svc.name}
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                            <span>{svc.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-[#6b6359]">{svc.category}</td>
                        <td className="py-3.5 pr-4 tabular-nums">
                          <Clock className="mr-1 inline h-3.5 w-3.5 text-[#a67f45]" />
                          {svc.durationMinutes} mnt
                        </td>
                        <td className="py-3.5 pr-4 font-bold tabular-nums">
                          {formatRupiah(svc.price)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <button
                            type="button"
                            onClick={() => handleToggleService(svc)}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                              svc.isActive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {svc.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Hapus Layanan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: STATUS PEMBAYARAN (4.7.2-b) */}
          {tab === 'payments' && (
            <div className="mt-6 rounded-3xl border border-[#e4ddd1] bg-white p-6">
              <h2 className="text-base font-bold text-[#171412]">
                Manajemen Nominal & Status Pembayaran (4.7.2-b)
              </h2>
              <p className="text-xs text-[#6b6359]">
                Verifikasi transfer QRIS/E-Wallet atau ubah status pembayaran pelanggan.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#efe8dc] text-[#6b6359]">
                      <th className="py-3 pr-4">Kode & Pelanggan</th>
                      <th className="py-3 pr-4">Jadwal</th>
                      <th className="py-3 pr-4">Nominal</th>
                      <th className="py-3 pr-4">Metode</th>
                      <th className="py-3 pr-4">Status Bayar</th>
                      <th className="py-3 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efe8dc]">
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-bold text-[#171412]">{b.bookingCode}</p>
                          <p className="text-[#6b6359]">{b.customerName}</p>
                        </td>
                        <td className="py-3.5 pr-4 tabular-nums">
                          {b.date} · {b.startTime}
                        </td>
                        <td className="py-3.5 pr-4 font-bold tabular-nums">
                          {formatRupiah(b.totalPrice)}
                        </td>
                        <td className="py-3.5 pr-4">{b.paymentMethod}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                              b.paymentStatus === 'lunas'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.paymentStatus === 'menunggu_verifikasi'
                                ? 'bg-amber-100 text-amber-800'
                                : b.paymentStatus === 'refund'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {b.paymentStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            {b.paymentStatus !== 'lunas' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBooking(
                                    b.id,
                                    { paymentStatus: 'lunas' },
                                    `Pembayaran ${b.bookingCode} dikonfirmasi Lunas.`
                                  )
                                }
                                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                Tandai Lunas
                              </button>
                            )}
                            {b.paymentStatus === 'lunas' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBooking(
                                    b.id,
                                    { paymentStatus: 'belum_bayar' },
                                    `Status pembayaran ${b.bookingCode} dikembalikan ke Belum Bayar.`
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-[#d6ccbc] px-2.5 py-1.5 text-[11px] font-semibold text-[#5c544b]"
                              >
                                <XCircle className="h-3 w-3" />
                                Reset
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: LAPORAN & ANALITIK (Image 2) */}
          {tab === 'analytics' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 lg:col-span-7">
                <h2 className="text-base font-bold text-[#171412]">
                  Ringkasan Performa & Tren Booking
                </h2>
                <p className="text-xs text-[#6b6359]">
                  Total pendapatan lunas:{' '}
                  <strong className="text-[#a67f45]">
                    {formatRupiah(analytics.totalRevenue)}
                  </strong>{' '}
                  dari {analytics.totalBookings} total transaksi.
                </p>

                {/* Clean Bar Chart */}
                <div className="mt-6 flex h-48 items-end gap-4 border-b border-[#e4ddd1] px-2 pb-2">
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
                        className="w-full max-w-[36px] rounded-t-xl bg-gradient-to-t from-[#171412] to-[#c29b61]"
                      />
                      <span className="text-[11px] font-semibold text-[#6b6359]">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 lg:col-span-5">
                <h2 className="text-base font-bold text-[#171412]">
                  Distribusi Metode Pembayaran
                </h2>
                <p className="text-xs text-[#6b6359]">
                  Berdasarkan booking aktif dan selesai saat ini
                </p>

                <div className="mt-5 space-y-3.5">
                  {(Object.keys(analytics.byMethod) as PaymentMethod[]).map((method) => {
                    const count = analytics.byMethod[method];
                    const total = Math.max(
                      1,
                      Object.values(analytics.byMethod).reduce((a, b) => a + b, 0)
                    );
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={method}>
                        <div className="mb-1 flex justify-between text-xs font-semibold">
                          <span>{method}</span>
                          <span className="tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-[#efe8dc]">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-[#c29b61]"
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
