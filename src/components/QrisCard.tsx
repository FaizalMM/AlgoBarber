'use client';

import { QrCode, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '@/lib/booking-logic';

export function QrisCard({
  amount,
  bookingCode,
}: {
  amount: number;
  bookingCode?: string;
}) {
  // Deterministic 15x15 matrix pattern seeded by amount + code
  const seedStr = `${bookingCode || 'ALGOBARBER'}-${amount}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 999983;
  }

  const cells: boolean[] = [];
  for (let r = 0; r < 15; r += 1) {
    for (let c = 0; c < 15; c += 1) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= 11;
      const inBottomLeft = r >= 11 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r % 11;
        const lc = c % 11;
        const isBorder = lr === 0 || lr === 3 || lc === 0 || lc === 3;
        const isCenter = lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
        cells.push(isBorder || isCenter);
      } else {
        const v = (seed + r * 37 + c * 19 + r * c * 7) % 11;
        cells.push(v % 2 === 0 || v === 3);
      }
    }
  }

  return (
    <div className="rounded-2xl border border-[#e4ddd1] bg-white p-5 text-center shadow-sm">
      <div className="mb-3 flex items-center justify-between border-b border-[#efe8dc] pb-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold tracking-wide text-[#171412] uppercase">
          <QrCode className="h-4 w-4 text-[#c29b61]" />
          QRIS AlgoBarber Studio
        </span>
        <span className="rounded-full bg-[#efe8dc] px-2.5 py-0.5 font-semibold text-[#6b6359]">
          NMID: ID10260058812
        </span>
      </div>

      <div className="mx-auto inline-grid grid-cols-15 gap-0.5 rounded-xl border border-[#e4ddd1] bg-white p-3">
        {cells.map((filled, idx) => (
          <span
            key={idx}
            className={`h-2.5 w-2.5 rounded-[1px] ${
              filled ? 'bg-[#171412]' : 'bg-transparent'
            }`}
          />
        ))}
      </div>

      <p className="mt-3 text-xs text-[#6b6359]">
        Total Pembayaran ·{' '}
        <span className="font-bold text-[#171412] tabular-nums">
          {formatRupiah(amount)}
        </span>
      </p>
      {bookingCode && (
        <p className="mt-0.5 text-[11px] font-medium text-[#a67f45]">
          Kode Referensi: {bookingCode}
        </p>
      )}
      <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#6b6359]">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        Mendukung GoPay, OVO, Dana, ShopeePay, & Mobile Banking
      </div>
    </div>
  );
}
