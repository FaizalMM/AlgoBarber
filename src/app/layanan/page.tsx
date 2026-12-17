import Link from 'next/link';
import { Check, Clock, MapPin, Phone } from 'lucide-react';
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
                Layanan & Tarif
              </h1>
              <p className="mt-1.5 text-sm text-zinc-500">
                Pilih satu atau gabungkan layanan saat melakukan booking jadwal.
              </p>
            </div>
            <Link
              href="/ai-hairstyle"
              className="w-fit rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:border-zinc-900"
            >
              Cek rekomendasi gaya via AI →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4"
              >
                <div>
                  <div className="overflow-hidden rounded-lg bg-stone-100">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                  <div className="mt-4">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {service.category}
                    </span>
                    <h2 className="mt-0.5 text-base font-semibold text-zinc-900">
                      {service.name}
                    </h2>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-base font-semibold text-zinc-900 tabular-nums">
                        {formatRupiah(service.price)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="h-3.5 w-3.5" />
                        {service.durationMinutes} mnt
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                      {service.description}
                    </p>
                    <ul className="mt-3.5 space-y-1.5 border-t border-stone-100 pt-3">
                      {service.features.map((f) => (
                        <li
                          key={f}
                          className="flex items-start gap-2 text-xs text-zinc-600"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5">
                  <Link
                    href={`/booking?service=${service.id}`}
                    className="block w-full rounded-lg bg-zinc-900 py-2 text-center text-xs font-medium text-white transition hover:bg-zinc-800"
                  >
                    Booking
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Studio Profile */}
        <section className="border-t border-stone-200 bg-white py-12">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-stone-200">
                <img
                  src="/images/barber-interior.jpg"
                  alt={profile.name}
                  className="h-72 w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="text-xs text-zinc-400">
                Rating {profile.rating}/5 ({profile.reviewCount} ulasan)
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-zinc-900">
                {profile.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                {profile.description}
              </p>

              <div className="mt-5 space-y-2.5 text-sm text-zinc-600">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-zinc-400" />
                  <span>
                    {profile.address}, {profile.city}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-zinc-400" />
                  <span>
                    {profile.openDays} · {profile.openTime} – {profile.closeTime} WIB
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-zinc-400" />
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
