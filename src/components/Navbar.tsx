'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, Scissors, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from './AuthProvider';

export function BarberLogo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
          dark ? 'bg-white text-zinc-900' : 'bg-zinc-900 text-white'
        }`}
      >
        <Scissors className="h-4 w-4" />
      </span>
      <span
        className={`text-base font-semibold tracking-tight ${
          dark ? 'text-white' : 'text-zinc-900'
        }`}
      >
        AlgoBarber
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
    { href: '/ai-hairstyle', label: 'AI Hairstyle' },
    { href: '/booking', label: 'Booking' },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f7]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <BarberLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                  active
                    ? 'font-medium text-zinc-900 bg-stone-200/70'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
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
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-stone-200/60 hover:text-zinc-900"
              >
                {user.role === 'admin' ? 'Admin' : user.name.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                title="Keluar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-stone-200/60 hover:text-zinc-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:text-zinc-900"
            >
              Masuk
            </Link>
          )}
          <Link
            href="/booking"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            Booking
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-800 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    active
                      ? 'bg-stone-100 font-medium text-zinc-900'
                      : 'text-zinc-600'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-2 border-t border-stone-100 pt-3">
              {user ? (
                <>
                  <Link
                    href={user.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-stone-200 px-3 py-2 text-center text-sm font-medium text-zinc-800"
                  >
                    {user.role === 'admin' ? 'Panel Admin' : 'Dashboard Saya'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg bg-stone-100 px-3 py-2 text-sm text-zinc-700"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-stone-200 px-3 py-2 text-center text-sm font-medium text-zinc-800"
                >
                  Masuk / Daftar
                </Link>
              )}
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-zinc-900 px-3 py-2 text-center text-sm font-medium text-white"
              >
                Booking Sekarang
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
