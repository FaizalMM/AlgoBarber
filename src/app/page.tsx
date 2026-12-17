import Link from 'next/link';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { calculateQueueStats, formatRupiah, getTodayIsoDate } from '@/lib/booking-logic';
import { readDb } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const db = readDb();
  const activeServices = db.services.filter((s) => s.isActive);
  const queueStats = calculateQueueStats(db.bookings, getTodayIsoDate());
  const { profile } = db;

  const crowdDot =
    queueStats.crowdLevel === 'Ramai'
      ? 'bg-red-500'
      : queueStats.crowdLevel === 'Sedang'
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Minimalist Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs text-zinc-500">
                <span className={`h-2 w-2 rounded-full ${crowdDot}`} />
                <span>
                  Antrean studio {queueStats.crowdLevel.toLowerCase()} · estimasi tunggu{' '}
                  <strong className="font-medium text-zinc-900">
                    {queueStats.estimatedWaitMinutes} menit
                  </strong>
                </span>
              </div>

              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:leading-[1.12]">
                Potongan presisi, tanpa antre panjang.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-500">
                Pilih layanan dan slot waktu yang tersedia secara real-time, atau cek
                rekomendasi gaya rambut sesuai bentuk wajah Anda sebelum datang ke studio.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
                >
                  Booking Kursi
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/ai-hairstyle"
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-900"
                >
                  Coba AI Face Scan
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap gap-10 border-t border-stone-200 pt-6 text-sm">
                <div>
                  <p className="font-semibold text-zinc-900 tabular-nums">
                    {profile.rating}/5
                  </p>
                  <p className="text-xs text-zinc-500">{profile.reviewCount} ulasan</p>
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">
                    {profile.openTime} – {profile.closeTime}
                  </p>
                  <p className="text-xs text-zinc-500">{profile.openDays}</p>
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">100% Lokal</p>
                  <p className="text-xs text-zinc-500">Foto wajah tidak dikirim ke server</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                <img
                  src="/images/hero-portrait.jpg"
                  alt="AlgoBarber Precision Cut"
                  className="h-[420px] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Layanan Kurasi */}
        <section className="border-t border-stone-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
                  Menu Layanan
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Durasi setiap layanan dihitung otomatis saat memilih slot.
                </p>
              </div>
              <Link
                href="/layanan"
                className="text-sm font-medium text-zinc-700 hover:text-zinc-900"
              >
                Lihat semua →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {activeServices.slice(0, 3).map((service) => (
                <div
                  key={service.id}
                  className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-[#faf9f7]/50 p-4 transition hover:border-stone-300 hover:bg-white"
                >
                  <div>
                    <div className="overflow-hidden rounded-lg bg-stone-100">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="h-48 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-zinc-900">
                        {service.name}
                      </h3>
                      <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                        {formatRupiah(service.price)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-stone-200/80 pt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      {service.durationMinutes} menit
                    </span>
                    <Link
                      href={`/booking?service=${service.id}`}
                      className="text-xs font-medium text-zinc-900 hover:underline"
                    >
                      Pilih layanan →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Simple 3-Step Flow */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Cara Booking
          </h2>
          <div className="mt-8 grid gap-8 border-t border-stone-200 pt-8 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Pilih layanan',
                desc: 'Pilih satu atau kombinasi layanan. Total durasi dan biaya tampil langsung.',
              },
              {
                num: '02',
                title: 'Pilih jam yang tersedia',
                desc: 'Slot yang sudah terisi atau bentrok dengan jadwal lain otomatis dinonaktifkan.',
              },
              {
                num: '03',
                title: 'Konfirmasi & datang',
                desc: 'Bayar via QRIS, transfer, atau tunai di studio dan pantau antrean Anda.',
              },
            ].map((step) => (
              <div key={step.num}>
                <p className="text-xs font-medium text-zinc-400 tabular-nums">
                  {step.num}
                </p>
                <h3 className="mt-2 text-base font-medium text-zinc-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Studio Minimal Info */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-stone-200 bg-white md:grid-cols-12">
            <div className="h-64 md:col-span-5 md:h-full">
              <img
                src="/images/barber-interior.jpg"
                alt="Interior AlgoBarber Studio"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-10 md:col-span-7">
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                {profile.city}
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-zinc-900">
                {profile.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-500">
                {profile.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                  {profile.address}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {profile.openDays}, {profile.openTime}–{profile.closeTime} WIB
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
