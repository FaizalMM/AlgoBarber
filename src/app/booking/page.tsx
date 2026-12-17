'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { QrisCard } from '@/components/QrisCard';
import { formatRupiah, getTodayIsoDate } from '@/lib/booking-logic';
import type { Booking, PaymentMethod, QueueStats, Service } from '@/lib/types';

interface SlotItem {
  time: string;
  endTime: string;
  available: boolean;
  reason?: string;
}

function BookingFlowContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [date, setDate] = useState<string>(getTodayIsoDate());
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [aiStyleNote, setAiStyleNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [markPaid, setMarkPaid] = useState(true);

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerPhone((prev) => prev || user.phone);
    }
  }, [user]);

  useEffect(() => {
    const styleParam = searchParams.get('style');
    if (styleParam) setAiStyleNote(styleParam);
  }, [searchParams]);

  useEffect(() => {
    async function loadInitial() {
      const [svcRes, bkgRes] = await Promise.all([
        fetch('/api/services', { cache: 'no-store' }),
        fetch('/api/bookings', { cache: 'no-store' }),
      ]);
      if (svcRes.ok) {
        const data = await svcRes.json();
        const list: Service[] = data.services || [];
        setServices(list);
        const paramService = searchParams.get('service');
        if (paramService && list.some((s) => s.id === paramService)) {
          setSelectedIds([paramService]);
        } else if (list.length > 0) {
          setSelectedIds([list[0].id]);
        }
      }
      if (bkgRes.ok) {
        const bData = await bkgRes.json();
        setQueueStats(bData.queueStats ?? null);
      }
    }
    loadInitial();
  }, [searchParams]);

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0),
    [selectedServices]
  );

  const loadAvailability = useCallback(async () => {
    if (totalDuration <= 0) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/bookings/availability?date=${encodeURIComponent(date)}&duration=${totalDuration}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots || []);
        setSelectedTime((prev) => {
          const stillValid = (data.slots || []).some(
            (s: SlotItem) => s.time === prev && s.available
          );
          return stillValid ? prev : '';
        });
      }
    } finally {
      setLoadingSlots(false);
    }
  }, [date, totalDuration]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const toggleService = (id: string) => {
    setError('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const quickDates = useMemo(() => {
    const items: Array<{ iso: string; label: string; sub: string }> = [];
    const base = new Date();
    for (let i = 0; i < 6; i += 1) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const offsetMs = d.getTimezoneOffset() * 60_000;
      const iso = new Date(d.getTime() - offsetMs).toISOString().slice(0, 10);
      const label =
        i === 0
          ? 'Hari Ini'
          : i === 1
          ? 'Besok'
          : d.toLocaleDateString('id-ID', { weekday: 'short' });
      const sub = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      items.push({ iso, label, sub });
    }
    return items;
  }, []);

  const handleConfirmBooking = async () => {
    setError('');
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Nama lengkap dan nomor WhatsApp wajib diisi.');
      return;
    }
    if (!selectedTime) {
      setError('Silakan pilih jam slot terlebih dahulu.');
      setStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'online',
          serviceIds: selectedIds,
          date,
          startTime: selectedTime,
          customerName,
          customerPhone,
          paymentMethod,
          markPaid: paymentMethod !== 'Tunai' && markPaid,
          aiStyleNote: aiStyleNote || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal membuat pemesanan.');
        await loadAvailability();
        return;
      }
      setCreatedBooking(data.booking);
      setQueueStats(data.queueStats ?? null);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="mt-3 text-2xl font-semibold text-zinc-900">
            Booking Dikonfirmasi
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Tunjukkan kode berikut saat tiba di studio.
          </p>

          <div className="mt-6 rounded-xl border border-stone-200 bg-[#faf9f7] p-4 text-left text-xs">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <p className="text-zinc-400">Kode Booking</p>
                <p className="text-lg font-semibold text-zinc-900 tabular-nums">
                  {createdBooking.bookingCode}
                </p>
              </div>
              <span className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
                {createdBooking.date} · {createdBooking.startTime}–{createdBooking.endTime}
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-zinc-600">
              <p>
                Nama: <strong className="text-zinc-900">{createdBooking.customerName}</strong>
              </p>
              <p>
                Layanan:{' '}
                <strong className="text-zinc-900">
                  {createdBooking.services.map((s) => s.name).join(' + ')}
                </strong>{' '}
                ({createdBooking.totalDuration} mnt)
              </p>
              {createdBooking.aiStyleNote && (
                <p>
                  Catatan gaya:{' '}
                  <strong className="text-zinc-900">{createdBooking.aiStyleNote}</strong>
                </p>
              )}
              <p>
                Pembayaran:{' '}
                <strong className="text-zinc-900">
                  {createdBooking.paymentMethod} · {formatRupiah(createdBooking.totalPrice)}
                </strong>
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link
              href={user ? '/dashboard' : '/login'}
              className="rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              {user ? 'Lihat di Dashboard' : 'Masuk Akun'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedBooking(null);
                setStep(1);
                setSelectedTime('');
                loadAvailability();
              }}
              className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-xs font-medium text-zinc-800 hover:border-zinc-900"
            >
              Booking Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Header & Minimal Stepper */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Booking Jadwal
          </h1>
          {queueStats && (
            <p className="mt-1 text-xs text-zinc-500">
              Status studio: {queueStats.crowdLevel.toLowerCase()} · estimasi antrean ~
              {queueStats.estimatedWaitMinutes} menit
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {[
            { num: 1, label: '1. Layanan' },
            { num: 2, label: '2. Jadwal' },
            { num: 3, label: '3. Konfirmasi' },
          ].map((s) => {
            const active = step === s.num;
            const passed = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num === 1) setStep(1);
                  if (s.num === 2 && selectedIds.length > 0) setStep(2);
                  if (s.num === 3 && selectedTime) setStep(3);
                }}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : passed
                    ? 'bg-stone-200 text-zinc-900'
                    : 'text-zinc-400'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Main Step Area */}
        <div className="lg:col-span-8">
          {step === 1 && (
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-zinc-900">
                  Pilih Layanan
                </h2>
                <Link
                  href="/ai-hairstyle"
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
                >
                  Cari gaya dengan AI →
                </Link>
              </div>

              <div className="mt-4 divide-y divide-stone-100 border-y border-stone-100">
                {services.map((svc) => {
                  const selected = selectedIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={`flex w-full items-center justify-between gap-4 py-3.5 text-left transition ${
                        selected ? 'bg-stone-50/80 px-3 -mx-3 rounded-lg' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            selected
                              ? 'border-zinc-900 bg-zinc-900 text-white'
                              : 'border-stone-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{svc.name}</p>
                          <p className="text-xs text-zinc-500">
                            {svc.durationMinutes} menit · {svc.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-zinc-900 tabular-nums">
                        {formatRupiah(svc.price)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  Catatan gaya rambut (opsional)
                </label>
                <input
                  type="text"
                  value={aiStyleNote}
                  onChange={(e) => setAiStyleNote(e.target.value)}
                  placeholder="Contoh: Textured Crop Low Fade"
                  className="w-full rounded-lg border border-stone-200 px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-40"
                >
                  Pilih Jadwal
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    Pilih Tanggal & Jam
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Menampilkan slot kosong untuk durasi {totalDuration} menit.
                  </p>
                </div>
                <input
                  type="date"
                  min={getTodayIsoDate()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-zinc-900"
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {quickDates.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setDate(d.iso)}
                    className={`rounded-lg border px-2.5 py-2 text-center transition ${
                      date === d.iso
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-stone-200 bg-white text-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    <p className="text-xs font-medium">{d.label}</p>
                    <p
                      className={`text-[11px] ${
                        date === d.iso ? 'text-zinc-300' : 'text-zinc-400'
                      }`}
                    >
                      {d.sub}
                    </p>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {loadingSlots ? (
                  <p className="py-8 text-center text-xs text-zinc-500">
                    Memeriksa slot tersedia...
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {slots.map((slot) => {
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          title={slot.reason}
                          className={`rounded-lg border py-2.5 text-center transition tabular-nums ${
                            !slot.available
                              ? 'cursor-not-allowed border-stone-100 bg-stone-50 text-zinc-300 line-through'
                              : active
                              ? 'border-zinc-900 bg-zinc-900 text-white'
                              : 'border-stone-200 bg-white text-zinc-900 hover:border-zinc-900'
                          }`}
                        >
                          <p className="text-sm font-medium">{slot.time}</p>
                          <p
                            className={`text-[10px] ${
                              active ? 'text-zinc-300' : 'text-zinc-400'
                            }`}
                          >
                            {slot.endTime}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!selectedTime}
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-40"
                >
                  Lanjut Konfirmasi
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold text-zinc-900">
                Data & Pembayaran
              </h2>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600">
                    Nama Pemesan
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-xs font-medium text-zinc-600">
                  Metode Pembayaran
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(['QRIS', 'Transfer Bank', 'E-Wallet', 'Tunai'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        paymentMethod === m
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-stone-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {m === 'Tunai' ? 'Bayar di Studio' : m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                {paymentMethod === 'QRIS' && (
                  <div className="grid items-center gap-4 rounded-xl border border-stone-200 bg-[#faf9f7] p-4 sm:grid-cols-2">
                    <QrisCard amount={totalPrice} />
                    <div className="space-y-2.5 text-xs text-zinc-600">
                      <p className="font-medium text-zinc-900">Scan QRIS untuk membayar</p>
                      <p>Mendukung GoPay, OVO, Dana, ShopeePay, dan m-Banking.</p>
                      <label className="flex items-center gap-2 pt-1 font-medium text-zinc-900">
                        <input
                          type="checkbox"
                          checked={markPaid}
                          onChange={(e) => setMarkPaid(e.target.checked)}
                          className="h-4 w-4 accent-zinc-900"
                        />
                        Saya sudah melakukan pembayaran
                      </label>
                    </div>
                  </div>
                )}

                {paymentMethod === 'Transfer Bank' && (
                  <div className="rounded-xl border border-stone-200 bg-[#faf9f7] p-4 text-xs text-zinc-600">
                    <p className="font-medium text-zinc-900">
                      BCA 8801-2345-6789 · a.n. AlgoBarber Studio
                    </p>
                    <label className="mt-2.5 flex items-center gap-2 font-medium text-zinc-900">
                      <input
                        type="checkbox"
                        checked={markPaid}
                        onChange={(e) => setMarkPaid(e.target.checked)}
                        className="h-4 w-4 accent-zinc-900"
                      />
                      Tandai sudah transfer
                    </label>
                  </div>
                )}

                {paymentMethod === 'E-Wallet' && (
                  <div className="rounded-xl border border-stone-200 bg-[#faf9f7] p-4 text-xs text-zinc-600">
                    <p className="font-medium text-zinc-900">
                      GoPay / OVO / Dana · 0812-3456-7890
                    </p>
                    <label className="mt-2.5 flex items-center gap-2 font-medium text-zinc-900">
                      <input
                        type="checkbox"
                        checked={markPaid}
                        onChange={(e) => setMarkPaid(e.target.checked)}
                        className="h-4 w-4 accent-zinc-900"
                      />
                      Tandai sudah bayar
                    </label>
                  </div>
                )}

                {paymentMethod === 'Tunai' && (
                  <div className="rounded-xl border border-stone-200 bg-[#faf9f7] p-4 text-xs text-zinc-500">
                    Bayar langsung di kasir setelah layanan selesai.
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Ubah Jam
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                  className="rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                >
                  {submitting ? 'Memproses...' : 'Konfirmasi Booking'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-zinc-900">Ringkasan</h3>

            <div className="mt-4 space-y-2.5 border-y border-stone-100 py-3.5 text-xs">
              {selectedServices.length === 0 ? (
                <p className="text-zinc-400">Belum ada layanan dipilih</p>
              ) : (
                selectedServices.map((s) => (
                  <div key={s.id} className="flex justify-between gap-2">
                    <span className="text-zinc-700">{s.name}</span>
                    <span className="font-medium text-zinc-900 tabular-nums">
                      {formatRupiah(s.price)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-500">
                <span>Tanggal</span>
                <span className="text-zinc-900">{date}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Jam</span>
                <span className="text-zinc-900">{selectedTime || '—'}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Durasi</span>
                <span className="inline-flex items-center gap-1 text-zinc-900 tabular-nums">
                  <Clock className="h-3 w-3 text-zinc-400" />
                  {totalDuration} mnt
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-3 text-sm font-semibold text-zinc-900">
                <span>Total</span>
                <span className="tabular-nums">{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-zinc-400">
              Keterlambatan lebih dari 2 antrean otomatis membatalkan slot agar dapat
              digunakan pelanggan lain.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-zinc-500">
              Memuat halaman booking...
            </div>
          }
        >
          <BookingFlowContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
