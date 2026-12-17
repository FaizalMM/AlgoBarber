import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  MapPin,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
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

  const crowdBadgeColor =
    queueStats.crowdLevel === 'Ramai'
      ? 'bg-amber-100 text-amber-800 border-amber-300'
      : queueStats.crowdLevel === 'Sedang'
      ? 'bg-[#efe8dc] text-[#7c5a27] border-[#d8c3a0]'
      : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#e4ddd1] bg-gradient-to-b from-[#f7f3ec] via-[#f7f3ec] to-[#efe8dc]/50">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#e4ddd1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6b6359] shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-[#a67f45]">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Face-Shape Recommendation
                </span>
                <span className="text-[#d6ccbc]">•</span>
                <span className={`rounded-full border px-2 py-0.5 text-[11px] ${crowdBadgeColor}`}>
                  Keramaian: {queueStats.crowdLevel} (~{queueStats.estimatedWaitMinutes} mnt)
                </span>
              </div>

              <h1 className="font-display mt-6 text-4xl font-bold tracking-tight text-[#171412] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Seni Presisi Barber Berpadu{' '}
                <span className="text-[#a67f45]">Kecerdasan Buatan</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#5c544b] sm:text-lg">
                Pesan layanan potong rambut tanpa antre panjang, dapatkan rekomendasi gaya rambut
                personal berbasis deteksi bentuk wajah secara langsung di perangkat Anda, dan
                pantau antrean secara real-time.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#171412] px-7 py-3.5 text-sm font-semibold text-[#f7f3ec] shadow-md transition hover:bg-[#2b2622]"
                >
                  Booking Kursi Sekarang
                  <ArrowRight className="h-4 w-4 text-[#c29b61]" />
                </Link>
                <Link
                  href="/ai-hairstyle"
                  className="inline-flex items-center gap-2 rounded-full border border-[#cfc4b2] bg-white px-6 py-3.5 text-sm font-semibold text-[#171412] transition hover:border-[#171412]"
                >
                  <Sparkles className="h-4 w-4 text-[#c29b61]" />
                  Coba AI Hairstylist
                </Link>
              </div>

              {/* Metrics Row */}
              <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-[#e4ddd1] pt-7">
                <div>
                  <div className="flex items-center gap-1.5 text-2xl font-bold text-[#171412] tabular-nums">
                    <Star className="h-5 w-5 fill-[#c29b61] text-[#c29b61]" />
                    {profile.rating}/5
                  </div>
                  <p className="mt-1 text-xs text-[#6b6359]">
                    {profile.reviewCount}+ Ulasan Pelanggan
                  </p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#171412] tabular-nums">
                    {queueStats.estimatedWaitMinutes} Mnt
                  </div>
                  <p className="mt-1 text-xs text-[#6b6359]">Estimasi Tunggu Saat Ini</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#171412] tabular-nums">100%</div>
                  <p className="mt-1 text-xs text-[#6b6359]">Privasi Foto Lokal</p>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="relative lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-[#d9cebc] bg-[#171412] shadow-2xl">
                <img
                  src="/images/hero-portrait.jpg"
                  alt="AlgoBarber Precision Haircut Portrait"
                  className="h-[460px] w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171412]/90 via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-white/15 bg-[#171412]/80 p-4 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#c29b61] uppercase">
                        AI Face-Shape Match
                      </p>
                      <p className="mt-0.5 text-base font-bold">
                        Textured Crop & Low Fade
                      </p>
                    </div>
                    <span className="rounded-full bg-[#c29b61] px-3 py-1 text-xs font-bold text-[#171412]">
                      98% Match
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#d6cdc2]">
                    Direkomendasikan untuk bentuk wajah Oval & Kotak · Diproses di sisi klien
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Feature Pills matching Image 2 */}
        <section className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: 'AI Hairstyle Recommendation',
                desc: 'Deteksi bentuk wajah & kecocokan gaya langsung di browser Anda.',
              },
              {
                icon: CalendarCheck,
                title: 'Smart Booking Anti-Bentrok',
                desc: 'Validasi slot satu antrean otomatis berdasarkan total durasi layanan.',
              },
              {
                icon: Users,
                title: 'Estimasi Antrean Real-Time',
                desc: 'Pantau waktu tunggu dan indikator keramaian sebelum berangkat.',
              },
              {
                icon: CreditCard,
                title: 'Pembayaran Fleksibel & Aman',
                desc: 'QRIS, Transfer Bank, E-Wallet, atau bayar langsung di studio.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[#e4ddd1] bg-white p-5 shadow-xs transition hover:border-[#c29b61]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#efe8dc] text-[#a67f45]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3.5 text-sm font-bold text-[#171412]">{feat.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6b6359]">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Layanan Kurasi Kami */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#a67f45] uppercase">
                Menu Layanan & Tarif
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold text-[#171412]">
                Layanan Kurasi Kami
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#6b6359]">
                Pilih satu atau kombinasikan beberapa layanan sekaligus. Sistem secara otomatis
                menghitung total durasi dan tarif sebelum Anda memilih slot.
              </p>
            </div>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171412] hover:text-[#a67f45]"
            >
              Lihat Seluruh Layanan & Profil Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeServices.slice(0, 3).map((service) => (
              <div
                key={service.id}
                className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white transition hover:shadow-lg ${
                  service.isPopular
                    ? 'border-[#171412] ring-1 ring-[#171412]'
                    : 'border-[#e4ddd1]'
                }`}
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-[#efe8dc]">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                    {service.isPopular && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#171412] px-3 py-1 text-[11px] font-bold text-[#c29b61]">
                        Paling Diminati
                      </span>
                    )}
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#171412] backdrop-blur-xs">
                      <Clock className="h-3.5 w-3.5 text-[#a67f45]" />
                      {service.durationMinutes} Menit
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#171412]">{service.name}</h3>
                    </div>
                    <p className="mt-1 text-2xl font-bold text-[#a67f45] tabular-nums">
                      {formatRupiah(service.price)}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#6b6359]">
                      {service.description}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-[#efe8dc] pt-4">
                      {service.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-xs text-[#3b352f]"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#a67f45]" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Link
                    href={`/booking?service=${service.id}`}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      service.isPopular
                        ? 'bg-[#171412] text-white hover:bg-[#2c2723]'
                        : 'border border-[#d6ccbc] bg-[#f7f3ec] text-[#171412] hover:bg-[#171412] hover:text-white'
                    }`}
                  >
                    Pilih & Booking
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Smart Booking 3 Langkah Mudah */}
        <section className="border-y border-[#e4ddd1] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold tracking-widest text-[#a67f45] uppercase">
                Alur Pemesanan Cepat
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold text-[#171412]">
                Smart Booking 3 Langkah Mudah
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Pilih Layanan & Estimasi Durasi',
                  desc: 'Pilih satu atau kombinasi layanan (mis. Precision Cut + Beard Sculpt). Total durasi dan nominal dihitung otomatis.',
                },
                {
                  step: '02',
                  title: 'Pilih Slot Waktu Real-Time Anti-Bentrok',
                  desc: 'Kalender ketersediaan satu antrean memblokir jam yang tumpang tindih dengan booking online maupun walk-in aktif.',
                },
                {
                  step: '03',
                  title: 'Datang Tepat Waktu & Duduk Santai',
                  desc: 'Selesaikan pembayaran via QRIS/Transfer atau di studio. Pantau antrean langsung dari dashboard pelanggan Anda.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-3xl border border-[#e4ddd1] bg-[#f7f3ec]/70 p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#171412] text-sm font-bold text-[#c29b61]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#171412]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6b6359]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Profil Studio & AI Promo Split */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-[#e4ddd1] bg-[#171412] text-[#f7f3ec] lg:grid-cols-12">
            <div className="h-72 lg:col-span-5 lg:h-full">
              <img
                src="/images/barber-interior.jpg"
                alt="Interior AlgoBarber Studio"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-8 sm:p-10 lg:col-span-7">
              <p className="text-xs font-bold tracking-widest text-[#c29b61] uppercase">
                Profil Barbershop · {profile.city}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold">{profile.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#cfc6ba]">
                {profile.description}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {profile.facilities.map((fac) => (
                  <div
                    key={fac}
                    className="flex items-center gap-2.5 rounded-xl border border-[#2d2722] bg-[#211d19] px-3.5 py-2.5 text-xs text-[#e5ddd2]"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#c29b61]" />
                    {fac}
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[#2d2722] pt-6 text-xs text-[#bfb5a8]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#c29b61]" />
                  {profile.address}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Scissors className="h-4 w-4 text-[#c29b61]" />
                  {profile.openDays} · {profile.openTime}–{profile.closeTime} WIB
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
