"use client";
import { useStore, rp } from "@/lib/store";
import { Icon, PaymentPill, card, btnSecondary } from "@/lib/ui";

export default function Riwayat() {
  const { payments } = useStore();
  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-600">{payments.length} transaksi · total {rp(total)}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Riwayat <em className="font-semibold italic text-coral">pembayaran</em></h1>
        </div>
        <button type="button" onClick={() => window.print()} className={btnSecondary}>
          <Icon name="printer" className="h-4 w-4" />Cetak
        </button>
      </header>

      <ul className="grid gap-4 md:grid-cols-2">
        {payments.map((p) => (
          <li key={p.id} className={card}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-600">Sewa {p.period}</p>
                <p className="mt-1 text-2xl font-extrabold">{rp(p.amount)}</p>
              </div>
              <PaymentPill status="Lunas" />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-slate-600">Tanggal</dt><dd className="text-right font-semibold">{p.date}</dd>
              <dt className="text-slate-600">Metode</dt><dd className="text-right font-semibold">{p.method}</dd>
              <dt className="text-slate-600">No. referensi</dt><dd className="text-right font-mono text-xs font-semibold">{p.ref}</dd>
            </dl>
          </li>
        ))}
        {payments.length === 0 && <li className="text-sm text-slate-600">Belum ada pembayaran.</li>}
      </ul>
    </div>
  );
}
