'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, phone, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Autentikasi gagal.');
        return;
      }

      await refreshUser();
      router.push(data.user?.role === 'admin' ? '/admin' : '/dashboard');
      router.refresh();
    } catch {
      setError('Terjadi kendala koneksi ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshUser();
        router.push(data.user?.role === 'admin' ? '/admin' : '/dashboard');
        router.refresh();
      } else {
        setError(data.error || 'Login demo gagal.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            {mode === 'login' ? 'Masuk ke AlgoBarber' : 'Buat Akun'}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            {mode === 'login'
              ? 'Kelola booking dan pantau antrean Anda.'
              : 'Daftar akun pelanggan dalam hitungan detik.'}
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-lg bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-md py-1.5 text-xs font-medium transition ${
                mode === 'login'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`rounded-md py-1.5 text-xs font-medium transition ${
                mode === 'register'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Daftar
            </button>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                {mode === 'login' ? 'Email atau No. Telepon' : 'Email'}
              </label>
              <input
                type={mode === 'login' ? 'text' : 'email'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="andi@algobarber.id"
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : '••••••••'}
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>

          <div className="mt-6 border-t border-stone-100 pt-4">
            <p className="text-[11px] text-zinc-400">Akses cepat demo:</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => quickDemoLogin('andi@algobarber.id', 'pelanggan123')}
                className="flex-1 rounded-lg border border-stone-200 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900"
              >
                Pelanggan
              </button>
              <button
                type="button"
                onClick={() => quickDemoLogin('admin@algobarber.id', 'admin123')}
                className="flex-1 rounded-lg border border-stone-200 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-900"
              >
                Admin Barber
              </button>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-zinc-500">
          Atau{' '}
          <Link href="/booking" className="font-medium text-zinc-900 underline">
            langsung pesan tanpa login
          </Link>
        </p>
      </main>
    </div>
  );
}
