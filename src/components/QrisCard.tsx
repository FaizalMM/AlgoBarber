'use client';

import { formatRupiah } from '@/lib/booking-logic';

export function QrisCard({
  amount,
  bookingCode,
}: {
  amount: number;
  bookingCode?: string;
}) {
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
    <div className="rounded-xl border border-stone-200 bg-white p-4 text-center">
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span className="font-medium text-zinc-900">QRIS AlgoBarber</span>
        <span>NMID: ID10260058812</span>
      </div>

      <div className="mx-auto inline-grid grid-cols-15 gap-0.5 rounded-lg border border-stone-200 bg-white p-2.5">
        {cells.map((filled, idx) => (
          <span
            key={idx}
            className={`h-2.5 w-2.5 rounded-[1px] ${
              filled ? 'bg-zinc-900' : 'bg-transparent'
            }`}
          />
        ))}
      </div>

      <p className="mt-3 text-xs text-zinc-500">
        Total{' '}
        <span className="font-semibold text-zinc-900 tabular-nums">
          {formatRupiah(amount)}
        </span>
      </p>
      {bookingCode && (
        <p className="mt-0.5 text-[11px] text-zinc-400">Ref: {bookingCode}</p>
      )}
    </div>
  );
}
