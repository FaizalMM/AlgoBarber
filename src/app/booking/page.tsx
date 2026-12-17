'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Scissors,
  Sparkles,
  Wallet,
} from 'lucide-react';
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
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#e4ddd1] bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-widest text-[#a67f45] uppercase">
            Booking Berhasil Terjadwal
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold text-[#171412]">
            Kursi Anda Telah Dikunci
          </h1>
          <p className="mt-2 text-sm text-[#6b6359]">
            Tunjukkan kode booking di bawah ini saat tiba di AlgoBarber Studio.
          </p>

          <div className="mt-6 rounded-2xl border border-[#e4ddd1] bg-[#f7f3ec] p-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4ddd1] pb-3">
              <div>
                <p className="text-[11px] font-semibold text-[#6b6359] uppercase">
                  Kode Booking
                </p>
                <p className="text-xl font-extrabold text-[#171412] tabular-nums">
                  {createdBooking.bookingCode}
                </p>
              </div>
              <span className="rounded-full bg-[#171412] px-3 py-1 text-xs font-semibold text-[#c29b61]">
                {createdBooking.date} · {createdBooking.startTime}–{createdBooking.endTime} WIB
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-[#3b352f]">
              <p>
                <span className="text-[#6b6359]">Pelanggan:</span>{' '}
                <strong>{createdBooking.customerName}</strong> ({createdBooking.customerPhone})
              </p>
              <p>
                <span className="text-[#6b6359]">Layanan:</span>{' '}
                <strong>
                  {createdBooking.services.map((s) => s.name).join(' + ')}
                </strong>{' '}
                ({createdBooking.totalDuration} menit)
              </p>
              {createdBooking.aiStyleNote && (
                <p>
                  <span className="text-[#6b6359]">Catatan AI Style:</span>{' '}
                  <strong className="text-[#a67f45]">{createdBooking.aiStyleNote}</strong>
                </p>
              )}
              <p>
                <span className="text-[#6b6359]">Pembayaran:</span>{' '}
                <strong>
                  {createdBooking.paymentMethod} · {formatRupiah(createdBooking.totalPrice)}
                </strong>{' '}
                ({createdBooking.paymentStatus.replace('_', ' ')})
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2c2723]"
            >
              {user ? 'Pantau di Dashboard Saya' : 'Masuk ke Dashboard'}
              <ArrowRight className="h-4 w-4 text-[#c29b61]" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setCreatedBooking(null);
                setStep(1);
                setSelectedTime('');
                loadAvailability();
              }}
              className="rounded-full border border-[#d6ccbc] bg-white px-6 py-3 text-sm font-semibold text-[#171412] hover:border-[#171412]"
            >
              Buat Booking Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Stepper matching Image 2 */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#e4ddd1] pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#a67f45] uppercase">
            Smart Booking Anti-Bentrok
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#171412]">
            Booking Jadwal Barber
          </h1>
          {queueStats && (
            <p className="mt-1 text-xs text-[#6b6359]">
              Status Studio Saat Ini: <strong>{queueStats.crowdLevel}</strong> · Estimasi
              tunggu antrean walk-in/aktif{' '}
              <strong className="text-[#171412]">~{queueStats.estimatedWaitMinutes} menit</strong>
            </p>
          )}
        </div>

        {/* 3-Step Indicator */}
        <div className="flex items-center gap-2">
          {[
            { num: 1, label: 'Pilih Layanan' },
            { num: 2, label: 'Pilih Jadwal' },
            { num: 3, label: 'Konfirmasi & Bayar' },
          ].map((s, i) => {
            const active = step === s.num;
            const passed = step > s.num;
            return (
              <div key={s.num} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (s.num === 1) setStep(1);
                    if (s.num === 2 && selectedIds.length > 0) setStep(2);
                    if (s.num === 3 && selectedTime) setStep(3);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#171412] text-white'
                      : passed
                      ? 'bg-[#c29b61]/25 text-[#7c5a27]'
                      : 'bg-white text-[#8c8378] border border-[#e4ddd1]'
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold">
                    {passed ? <Check className="h-3 w-3" /> : s.num}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
                {i < 2 && <span className="h-px w-4 bg-[#d6ccbc]" />}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Main Step Content */}
        <div className="lg:col-span-8">
          {step === 1 && (
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#171412]">
                    1. Pilih Satu atau Beberapa Layanan
                  </h2>
                  <p className="text-xs text-[#6b6359]">
                    Total durasi gabungan akan dipakai untuk validasi ketersediaan slot.
                  </p>
                </div>
                <Link
                  href="/ai-hairstyle"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#efe8dc] px-3 py-1.5 text-xs font-semibold text-[#7c5a27] hover:bg-[#e4d9c5]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Bingung? Cek AI Scan
                </Link>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {services.map((svc) => {
                  const selected = selectedIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-[#171412] bg-[#f7f3ec] ring-1 ring-[#171412]'
                          : 'border-[#e4ddd1] bg-white hover:border-[#c29b61]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={svc.image}
                            alt={svc.name}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                          <div>
                            <span className="text-[10px] font-bold tracking-wider text-[#a67f45] uppercase">
                              {svc.category}
                            </span>
                            <h3 className="text-sm font-bold text-[#171412]">{svc.name}</h3>
                            <p className="mt-0.5 text-xs text-[#6b6359]">
                              <Clock className="mr-1 inline h-3 w-3" />
                              {svc.durationMinutes} menit
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[#171412] bg-[#171412] text-white'
                              : 'border-[#d6ccbc] bg-white'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#e4ddd1] pt-2.5">
                        <span className="text-xs text-[#6b6359]">Tarif layanan</span>
                        <span className="text-sm font-bold text-[#171412] tabular-nums">
                          {formatRupiah(svc.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                  Catatan Gaya Rambut / Referensi AI (Opsional)
                </label>
                <input
                  type="text"
                  value={aiStyleNote}
                  onChange={(e) => setAiStyleNote(e.target.value)}
                  placeholder="Contoh: Textured Crop Low Fade atau hasil rekomendasi AI..."
                  className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-4 py-2.5 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                />
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2c2723] disabled:opacity-40"
                >
                  Lanjut Pilih Jadwal
                  <ArrowRight className="h-4 w-4 text-[#c29b61]" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#171412]">
                    2. Pilih Tanggal & Slot Waktu
                  </h2>
                  <p className="text-xs text-[#6b6359]">
                    Menampilkan slot yang bebas bentrok untuk total durasi{' '}
                    <strong>{totalDuration} menit</strong> (1 antrean aktif).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#a67f45]" />
                  <input
                    type="date"
                    min={getTodayIsoDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-xl border border-[#d6ccbc] bg-[#faf8f4] px-3 py-1.5 text-xs font-semibold text-[#171412]"
                  />
                </div>
              </div>

              {/* Quick Date Pills */}
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {quickDates.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setDate(d.iso)}
                    className={`rounded-xl border px-3 py-2 text-center transition ${
                      date === d.iso
                        ? 'border-[#171412] bg-[#171412] text-white'
                        : 'border-[#e4ddd1] bg-[#faf8f4] text-[#171412] hover:border-[#c29b61]'
                    }`}
                  >
                    <p className="text-xs font-bold">{d.label}</p>
                    <p
                      className={`text-[10px] ${
                        date === d.iso ? 'text-[#c29b61]' : 'text-[#6b6359]'
                      }`}
                    >
                      {d.sub}
                    </p>
                  </button>
                ))}
              </div>

              {/* Slot Grid */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between text-xs text-[#6b6359]">
                  <span>Pilih Jam Mulai (WIB)</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-white border border-[#cfc4b2]" />
                      Tersedia
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#e8e2d8]" />
                      Terisi / Bentrok
                    </span>
                  </div>
                </div>

                {loadingSlots ? (
                  <p className="py-8 text-center text-xs text-[#6b6359]">
                    Memeriksa ketersediaan slot real-time...
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                    {slots.map((slot) => {
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          title={
                            slot.available
                              ? `${slot.time} – ${slot.endTime}`
                              : slot.reason
                          }
                          className={`rounded-xl border px-3 py-2.5 text-center transition tabular-nums ${
                            !slot.available
                              ? 'cursor-not-allowed border-[#ebe5da] bg-[#f1ece3] text-[#aba297] line-through'
                              : active
                              ? 'border-[#171412] bg-[#171412] text-white shadow-sm'
                              : 'border-[#dcd3c4] bg-white text-[#171412] hover:border-[#c29b61]'
                          }`}
                        >
                          <p className="text-sm font-bold">{slot.time}</p>
                          <p
                            className={`text-[10px] ${
                              active ? 'text-[#c29b61]' : 'text-[#8c8378]'
                            }`}
                          >
                            s/d {slot.endTime}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-7 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ccbc] px-5 py-2.5 text-xs font-semibold text-[#171412] hover:border-[#171412]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!selectedTime}
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2c2723] disabled:opacity-40"
                >
                  Lanjut ke Pembayaran
                  <ArrowRight className="h-4 w-4 text-[#c29b61]" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#171412]">
                3. Konfirmasi Pesanan & Pembayaran
              </h2>
              <p className="mt-0.5 text-xs text-[#6b6359]">
                Lengkapi data kontak dan pilih metode pembayaran yang Anda inginkan.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                    Nama Pemesan
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-4 py-2.5 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] px-4 py-2.5 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                  />
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold text-[#3b352f]">
                  Metode Pembayaran
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      { id: 'QRIS', label: 'QRIS Instan', icon: CreditCard },
                      { id: 'Transfer Bank', label: 'Transfer Bank', icon: Wallet },
                      { id: 'E-Wallet', label: 'E-Wallet', icon: Wallet },
                      { id: 'Tunai', label: 'Bayar di Studio', icon: Scissors },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition ${
                          active
                            ? 'border-[#171412] bg-[#171412] text-white'
                            : 'border-[#e4ddd1] bg-[#faf8f4] text-[#171412] hover:border-[#c29b61]'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            active ? 'text-[#c29b61]' : 'text-[#a67f45]'
                          }`}
                        />
                        <span className="text-xs font-bold">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Detail Box */}
              <div className="mt-5">
                {paymentMethod === 'QRIS' && (
                  <div className="grid items-center gap-5 rounded-2xl border border-[#e4ddd1] bg-[#faf8f4] p-4 sm:grid-cols-2">
                    <QrisCard amount={totalPrice} />
                    <div className="space-y-3 text-xs text-[#5c544b]">
                      <p className="font-bold text-[#171412]">
                        Cara Pembayaran QRIS:
                      </p>
                      <ol className="list-inside list-decimal space-y-1.5">
                        <li>Buka aplikasi e-wallet atau m-banking Anda.</li>
                        <li>Scan kode QRIS AlgoBarber Studio di samping.</li>
                        <li>Pastikan nominal sesuai total tagihan.</li>
                      </ol>
                      <label className="flex items-center gap-2 pt-2 font-semibold text-[#171412]">
                        <input
                          type="checkbox"
                          checked={markPaid}
                          onChange={(e) => setMarkPaid(e.target.checked)}
                          className="h-4 w-4 accent-[#171412]"
                        />
                        Saya sudah melakukan scan & transfer QRIS
                      </label>
                    </div>
                  </div>
                )}

                {paymentMethod === 'Transfer Bank' && (
                  <div className="rounded-2xl border border-[#e4ddd1] bg-[#faf8f4] p-4 text-xs text-[#3b352f]">
                    <p className="font-bold text-[#171412]">
                      Transfer Bank BCA · 8801-2345-6789 (a.n. AlgoBarber Studio)
                    </p>
                    <p className="mt-1 text-[#6b6359]">
                      Nominal: <strong className="text-[#171412]">{formatRupiah(totalPrice)}</strong>
                    </p>
                    <label className="mt-3 flex items-center gap-2 font-semibold text-[#171412]">
                      <input
                        type="checkbox"
                        checked={markPaid}
                        onChange={(e) => setMarkPaid(e.target.checked)}
                        className="h-4 w-4 accent-[#171412]"
                      />
                      Tandai sudah transfer (menunggu verifikasi kasir)
                    </label>
                  </div>
                )}

                {paymentMethod === 'E-Wallet' && (
                  <div className="rounded-2xl border border-[#e4ddd1] bg-[#faf8f4] p-4 text-xs text-[#3b352f]">
                    <p className="font-bold text-[#171412]">
                      GoPay / OVO / Dana · 0812-3456-7890 (AlgoBarber Studio)
                    </p>
                    <p className="mt-1 text-[#6b6359]">
                      Nominal: <strong className="text-[#171412]">{formatRupiah(totalPrice)}</strong>
                    </p>
                    <label className="mt-3 flex items-center gap-2 font-semibold text-[#171412]">
                      <input
                        type="checkbox"
                        checked={markPaid}
                        onChange={(e) => setMarkPaid(e.target.checked)}
                        className="h-4 w-4 accent-[#171412]"
                      />
                      Tandai sudah bayar via E-Wallet
                    </label>
                  </div>
                )}

                {paymentMethod === 'Tunai' && (
                  <div className="rounded-2xl border border-[#e4ddd1] bg-[#faf8f4] p-4 text-xs text-[#5c544b]">
                    Pembayaran dilakukan langsung di kasir setelah layanan selesai. Harap
                    hadir tepat waktu — keterlambatan melebihi 2 antrean membatalkan slot
                    secara otomatis.
                  </div>
                )}
              </div>

              <div className="mt-7 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ccbc] px-5 py-2.5 text-xs font-semibold text-[#171412] hover:border-[#171412]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Ubah Jadwal
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                  className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#2c2723] disabled:opacity-50"
                >
                  {submitting ? 'Memproses Booking...' : 'Konfirmasi & Kunci Jadwal'}
                  <CheckCircle2 className="h-4 w-4 text-[#c29b61]" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Order Summary */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#e4ddd1] bg-white p-6 shadow-xs">
            <h3 className="font-display text-lg font-bold text-[#171412]">
              Ringkasan Pesanan
            </h3>
            <p className="text-xs text-[#6b6359]">AlgoBarber Studio · Single-Queue</p>

            <div className="mt-5 space-y-3 border-y border-[#efe8dc] py-4">
              {selectedServices.length === 0 ? (
                <p className="text-xs text-[#8c8378]">Belum ada layanan dipilih.</p>
              ) : (
                selectedServices.map((s) => (
                  <div key={s.id} className="flex items-start justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-[#171412]">{s.name}</p>
                      <p className="text-[#6b6359]">{s.durationMinutes} menit</p>
                    </div>
                    <span className="font-bold text-[#171412] tabular-nums">
                      {formatRupiah(s.price)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#6b6359]">
                <span>Tanggal</span>
                <span className="font-semibold text-[#171412]">{date}</span>
              </div>
              <div className="flex justify-between text-[#6b6359]">
                <span>Jam Slot</span>
                <span className="font-semibold text-[#171412]">
                  {selectedTime || 'Belum dipilih'}
                </span>
              </div>
              <div className="flex justify-between text-[#6b6359]">
                <span>Total Durasi</span>
                <span className="font-semibold text-[#171412] tabular-nums">
                  {totalDuration} menit
                </span>
              </div>
              <div className="flex justify-between border-t border-[#efe8dc] pt-3 text-sm">
                <span className="font-bold text-[#171412]">Total Pembayaran</span>
                <span className="text-lg font-extrabold text-[#a67f45] tabular-nums">
                  {formatRupiah(totalPrice)}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#f7f3ec] p-3.5 text-[11px] leading-relaxed text-[#6b6359]">
              <strong className="text-[#171412]">Kebijakan Antrean:</strong> Keterlambatan
              lebih dari 2 antrean otomatis membatalkan booking agar slot dapat dipakai
              pelanggan lain.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#6b6359]">
              Memuat Smart Booking...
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
