'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Lock, Mail, Phone, Scissors, ShieldCheck, User } from 'lucide-react';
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
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password };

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
      if (data.user?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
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
    <div className="min-h-screen flex flex-col bg-[#f7f3ec]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-3xl border border-[#e4ddd1] bg-white shadow-xl md:grid-cols-12">
          {/* Left Editorial Visual */}
          <div className="relative hidden flex-col justify-between bg-[#171412] p-8 text-[#f7f3ec] md:col-span-5 md:flex">
            <img
              src="/images/barber-interior.jpg"
              alt="AlgoBarber Studio"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#c29b61]/40 bg-[#171412]/70 px-3 py-1 text-xs font-semibold text-[#c29b61]">
                <Scissors className="h-3.5 w-3.5" />
                AlgoBarber Portal
              </span>
              <h2 className="font-display mt-5 text-3xl font-bold leading-tight">
                {mode === 'login'
                  ? 'Selamat Datang Kembali.'
                  : 'Mulai Perjalanan Gaya Terbaikmu.'}
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#d7cfc4]">
                Kelola jadwal potong rambut tanpa antre, simpan hasil analisis AI bentuk
                wajah, atau akses dasbor operasional barbershop.
              </p>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/15 bg-[#171412]/80 p-4 backdrop-blur-xs">
              <p className="text-[11px] font-bold tracking-wider text-[#c29b61] uppercase">
                Akses Cepat Pengujian (Demo)
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('andi@algobarber.id', 'pelanggan123')}
                  className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-left text-xs font-medium text-white transition hover:bg-white/20"
                >
                  <span>Masuk sebagai Pelanggan (Andi)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#c29b61]" />
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin@algobarber.id', 'admin123')}
                  className="flex items-center justify-between rounded-xl bg-[#c29b61]/20 px-3 py-2 text-left text-xs font-medium text-[#f2dec0] transition hover:bg-[#c29b61]/30"
                >
                  <span>Masuk sebagai Admin / Tukang Cukur</span>
                  <ShieldCheck className="h-3.5 w-3.5 text-[#c29b61]" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-6 sm:p-10 md:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#171412]">
                  {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
                </h1>
                <p className="mt-1 text-xs text-[#6b6359]">
                  {mode === 'login'
                    ? 'Masuk untuk melanjutkan pemesanan dan simulasi gaya rambut.'
                    : 'Daftarkan akun pelanggan AlgoBarber dalam hitungan detik.'}
                </p>
              </div>
            </div>

            {/* Tab Switcher matching Image 2 */}
            <div className="mt-6 grid grid-cols-2 rounded-xl border border-[#e4ddd1] bg-[#f7f3ec] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-[#171412] text-white shadow-xs'
                    : 'text-[#6b6359] hover:text-[#171412]'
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
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'register'
                    ? 'bg-[#171412] text-white shadow-xs'
                    : 'text-[#6b6359] hover:text-[#171412]'
                }`}
              >
                Daftar
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="absolute top-3 left-3.5 h-4 w-4 text-[#8c8378]" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] py-2.5 pr-4 pl-10 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                      Nomor WhatsApp / Telepon
                    </label>
                    <div className="relative">
                      <Phone className="absolute top-3 left-3.5 h-4 w-4 text-[#8c8378]" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] py-2.5 pr-4 pl-10 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                  {mode === 'login' ? 'Email atau Nomor Telepon' : 'Email'}
                </label>
                <div className="relative">
                  <Mail className="absolute top-3 left-3.5 h-4 w-4 text-[#8c8378]" />
                  <input
                    type={mode === 'login' ? 'text' : 'email'}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="andi@algobarber.id"
                    className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] py-2.5 pr-4 pl-10 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute top-3 left-3.5 h-4 w-4 text-[#8c8378]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                    className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] py-2.5 pr-4 pl-10 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3b352f]">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute top-3 left-3.5 h-4 w-4 text-[#8c8378]" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      className="w-full rounded-xl border border-[#dcd3c4] bg-[#faf8f4] py-2.5 pr-4 pl-10 text-sm text-[#171412] outline-none focus:border-[#c29b61] focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171412] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2c2723] disabled:opacity-60"
              >
                {submitting
                  ? 'Memproses...'
                  : mode === 'login'
                  ? 'Masuk'
                  : 'Daftar Sekarang'}
                <ArrowRight className="h-4 w-4 text-[#c29b61]" />
              </button>
            </form>

            {/* Mobile Demo Credentials */}
            <div className="mt-6 rounded-2xl border border-[#e4ddd1] bg-[#f7f3ec] p-4 md:hidden">
              <p className="text-[11px] font-bold text-[#a67f45] uppercase">Akun Demo</p>
              <div className="mt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('andi@algobarber.id', 'pelanggan123')}
                  className="rounded-lg bg-white px-3 py-2 text-left text-xs font-semibold text-[#171412]"
                >
                  Pelanggan: andi@algobarber.id / pelanggan123
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin@algobarber.id', 'admin123')}
                  className="rounded-lg bg-[#171412] px-3 py-2 text-left text-xs font-semibold text-[#f7f3ec]"
                >
                  Admin Barber: admin@algobarber.id / admin123
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[#6b6359]">
              Ingin langsung pesan tanpa login?{' '}
              <Link href="/booking" className="font-semibold text-[#a67f45] underline">
                Lanjutkan ke Smart Booking
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
