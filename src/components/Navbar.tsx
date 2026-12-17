'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CalendarCheck, LayoutDashboard, LogOut, Menu, Scissors, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from './AuthProvider';

export function BarberLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
          dark
            ? 'border-[#c29b61]/40 bg-[#25211d] text-[#c29b61]'
            : 'border-[#171412]/10 bg-[#171412] text-[#c29b61]'
        } shadow-sm`}
      >
        <Scissors className="h-4 w-4" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-bold tracking-tight ${
            dark ? 'text-[#f7f3ec]' : 'text-[#171412]'
          }`}
        >
          AlgoBarber
        </span>
        <span className="text-[10px] font-medium tracking-widest text-[#a67f45] uppercase">
          Smart Grooming
        </span>
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Beranda' },
    { href: '/layanan', label: 'Layanan' },
    { href: '/ai-hairstyle', label: 'AI Hairstyle', icon: Sparkles },
    { href: '/booking', label: 'Smart Booking' },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4ddd1] bg-[#f7f3ec]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <BarberLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#171412] text-[#f7f3ec] shadow-sm'
                    : 'text-[#554e46] hover:bg-[#efe8dc] hover:text-[#171412]'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5 text-[#c29b61]" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                href={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 rounded-full border border-[#d6ccbc] bg-white px-4 py-2 text-sm font-semibold text-[#171412] transition hover:border-[#c29b61]"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4 text-[#c29b61]" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-[#c29b61]" />
                )}
                {user.role === 'admin' ? 'Admin Panel' : `Halo, ${user.name.split(' ')[0]}`}
              </Link>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e4ddd1] bg-white text-[#6b6359] transition hover:border-[#171412] hover:text-[#171412]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ccbc] bg-white px-4 py-2 text-sm font-semibold text-[#171412] transition hover:border-[#171412]"
            >
              <User className="h-4 w-4 text-[#6b6359]" />
              Masuk
            </Link>
          )}
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-5 py-2 text-sm font-semibold text-[#f7f3ec] shadow-sm transition hover:bg-[#2c2723]"
          >
            <CalendarCheck className="h-4 w-4 text-[#c29b61]" />
            Booking Sekarang
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e4ddd1] bg-white text-[#171412] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#e4ddd1] bg-[#f7f3ec] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    active
                      ? 'bg-[#171412] text-white'
                      : 'bg-white/70 text-[#171412]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#e4ddd1] pt-3">
              {user ? (
                <>
                  <Link
                    href={user.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#d6ccbc] bg-white px-4 py-2.5 text-center text-sm font-semibold"
                  >
                    {user.role === 'admin' ? 'Admin Panel' : 'Dashboard Pelanggan'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-xl bg-[#efe8dc] px-4 py-2.5 text-sm font-semibold text-[#171412]"
                  >
                    Keluar ({user.name})
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-[#d6ccbc] bg-white px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Masuk / Daftar
                </Link>
              )}
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#171412] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Booking Kursi Sekarang
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
