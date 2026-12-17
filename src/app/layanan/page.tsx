import Link from 'next/link';
import { ArrowRight, Check, Clock, MapPin, Phone, Scissors, Sparkles, Star } from 'lucide-react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { formatRupiah } from '@/lib/booking-logic';
import { readDb } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function LayananPage() {
  const db = readDb();
  const services = db.services.filter((s) => s.isActive);
  const { profile } = db;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[#e4ddd1] bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold tracking-widest text-[#a67f45] uppercase">
                  Katalog Layanan & Tarif Resmi
                </p>
                <h1 className="font-display mt-2 text-3xl font-bold text-[#171412] sm:text-4xl">
                  Layanan Grooming AlgoBarber
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-[#6b6359]">
                  Setiap layanan dirancang dengan estimasi durasi yang terintegrasi ke sistem
                  antrean Smart Booking agar Anda tidak perlu menunggu lama di lokasi.
                </p>
              </div>
              <Link
                href="/ai-hairstyle"
                className="inline-flex items-center gap-2 rounded-full border border-[#c29b61] bg-[#f7f3ec] px-5 py-2.5 text-sm font-semibold text-[#171412] hover:bg-[#efe8dc]"
              >
                <Sparkles className="h-4 w-4 text-[#a67f45]" />
                Cek Gaya Cocok via AI
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#e4ddd1] bg-[#f7f3ec]/40 transition hover:border-[#c29b61] hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#171412]/85 px-2.5 py-1 text-[11px] font-semibold text-[#f7f3ec]">
                        {service.category}
                      </span>
                    </div>
                    <div className="p-5">
                      <h2 className="text-base font-bold text-[#171412]">{service.name}</h2>
                      <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-xl font-bold text-[#a67f45] tabular-nums">
                          {formatRupiah(service.price)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6b6359]">
                          <Clock className="h-3.5 w-3.5" />
                          {service.durationMinutes} mnt
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#6b6359]">
                        {service.description}
                      </p>
                      <ul className="mt-3.5 space-y-1.5 border-t border-[#e4ddd1] pt-3">
                        {service.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-[11px] text-[#3b352f]">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#a67f45]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      href={`/booking?service=${service.id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171412] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2c2723]"
                    >
                      Pesan Sekarang
                      <ArrowRight className="h-3.5 w-3.5 text-[#c29b61]" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Profil Usaha */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-3xl border border-[#e4ddd1] bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#e4ddd1]">
                <img
                  src="/images/barber-interior.jpg"
                  alt={profile.name}
                  className="h-80 w-full object-cover"
                />
              </div>
            </div>
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#efe8dc] px-3 py-1 text-xs font-semibold text-[#7c5a27]">
                <Star className="h-3.5 w-3.5 fill-[#c29b61] text-[#c29b61]" />
                {profile.rating}/5 Rating Studio ({profile.reviewCount} Ulasan)
              </div>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#171412]">
                {profile.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6b6359]">
                {profile.description}
              </p>

              <div className="mt-6 space-y-3 text-sm text-[#3b352f]">
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-[#a67f45]" />
                  <span>
                    {profile.address}, {profile.city}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#a67f45]" />
                  <span>
                    {profile.openDays} · {profile.openTime} – {profile.closeTime} WIB
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Scissors className="h-4 w-4 text-[#a67f45]" />
                  <span>Lead Barber: {profile.masterBarber}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#a67f45]" />
                  <span>{profile.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
