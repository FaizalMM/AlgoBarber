import Link from 'next/link';
import { BarberLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BarberLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-500">
              Pemesanan kursi barbershop tanpa antre panjang dan rekomendasi gaya rambut
              berbasis analisis bentuk wajah di browser Anda.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Menu
            </p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/" className="hover:text-zinc-900">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-zinc-900">
                  Layanan & Tarif
                </Link>
              </li>
              <li>
                <Link href="/ai-hairstyle" className="hover:text-zinc-900">
                  AI Hairstyle
                </Link>
              </li>
              <li>
                <Link href="/booking" className="hover:text-zinc-900">
                  Booking Jadwal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-zinc-900">
                  Panel Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Studio
            </p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>Jl. Ketintang Baru Selatan No. 88, Surabaya</li>
              <li>Senin – Minggu, 09:00 – 21:00 WIB</li>
              <li>+62 812-3456-7890</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-stone-100 pt-6 text-xs text-zinc-400 sm:flex-row">
          <p>© 2026 AlgoBarber · Kelompok 5 Teknik Informatika UNESA</p>
          <p>Smart Barber, Smarter You.</p>
        </div>
      </div>
    </footer>
  );
}
