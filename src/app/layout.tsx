import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'AlgoBarber — Smart Barber, Smarter You',
  description:
    'Pemesanan jadwal potong rambut tanpa antre dan simulasi gaya rambut berbasis deteksi bentuk wajah.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#faf9f7] text-zinc-900 selection:bg-zinc-900 selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
