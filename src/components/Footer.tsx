import Link from 'next/link';
import { Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BarberLogo } from './Navbar';

export function Footer() {
  return (
    <footer className="border-t border-[#e4ddd1] bg-[#171412] text-[#e7e0d5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BarberLogo dark />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#b2a89c]">
              Platform Pemesanan dan Simulasi Gaya Rambut Berbasis Kecerdasan Buatan.
              Menggabungkan Smart Booking anti-bentrok, estimasi antrean real-time,
              dan AI Face-Shape Recommendation yang diproses 100% di perangkat Anda.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#c29b61]/30 bg-[#231f1b] px-3.5 py-1.5 text-xs font-medium text-[#d7b989]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#c29b61]" />
              Privasi Terjaga: Pemrosesan Foto Wajah 100% Client-Side
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-widest text-[#c29b61] uppercase">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#c8bfb4]">
              <li>
                <Link href="/" className="hover:text-white">
                  Beranda & Kurasi
                </Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-white">
                  Layanan & Tarif
                </Link>
              </li>
              <li>
                <Link href="/ai-hairstyle" className="hover:text-white">
                  AI Face Scan
                </Link>
              </li>
              <li>
                <Link href="/booking" className="hover:text-white">
                  Smart Booking
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Dasbor Barber / Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-widest text-[#c29b61] uppercase">
              Studio & Jam Buka
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#c8bfb4]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c29b61]" />
                <span>Jl. Ketintang Baru Selatan No. 88, Surabaya</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#c29b61]" />
                <span>Senin – Minggu: 09:00 – 21:00 WIB</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#c29b61]" />
                <span>+62 812-3456-7890</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#2c2621] pt-6 text-xs text-[#8f867b] sm:flex-row">
          <p>© 2026 AlgoBarber — Kelompok 5 S1 Teknik Informatika UNESA.</p>
          <p>Smart Barber, Smarter You.</p>
        </div>
      </div>
    </footer>
  );
}
