import type { Metadata } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'AlgoBarber — Smart Barber, Smarter You.',
  description:
    'Platform Pemesanan dan Simulasi Gaya Rambut Berbasis Kecerdasan Buatan. Smart Booking anti-bentrok dan AI Face-Shape Recommendation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#f7f3ec] text-[#171412] selection:bg-[#c29b61]/30">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
