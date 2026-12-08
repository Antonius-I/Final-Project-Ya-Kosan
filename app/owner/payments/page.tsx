"use client";
import { useState } from "react";
import { useStore, rp, RENT } from "@/lib/store";
import { PaymentPill, Icon, Ring, card, tile, btnSecondary } from "@/lib/ui";

export default function PaymentMonitoring() {
  const { rooms, sendReminder } = useStore();
  const [sent, setSent] = useState<string | null>(null);
  const paid = rooms.filter((r) => r.status === "Lunas").length;
  const late = rooms.filter((r) => r.status === "Terlambat").length;
  const unpaid = rooms.filter((r) => r.status === "Belum bayar").length;
  const pct = rooms.length ? Math.round((paid / rooms.length) * 100) : 0;
  const collected = paid * RENT;
  const expected = rooms.length * RENT;

  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-sm font-semibold text-slate-600">Desember 2026 · {rooms.length} kamar</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">
          Pembayaran <em className="font-semibold italic text-coral">{pct}% masuk</em>
        </h1>
      </header>

      <section className="grid gap-4 md:grid-cols-4">
        <div className={`${tile} bg-navy text-white md:col-span-2`}>
          <div className="flex items-center gap-6">
            <div className="relative grid shrink-0 place-items-center">
              <Ring value={pct} size={130} stroke={14} tone="#F5D26B" />
              <span className="absolute text-3xl font-extrabold">{pct}%</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white/80">Terkumpul</p>
              <p className="mt-1 text-2xl font-extrabold">{rp(collected)}</p>
              <p className="mt-1 text-sm text-white/80">dari {rp(expected)} yang diharapkan</p>
            </div>
          </div>
        </div>
        <div className={`${tile} bg-coral text-white`}>
          <Icon name="alert" className="h-6 w-6" />
          <p className="mt-6 text-sm font-semibold text-white/90">Terlambat</p>
          <p className="mt-1 text-6xl font-extrabold leading-none">{late}</p>
          <p className="mt-2 text-sm text-white/90">Perlu ditindak lanjuti</p>
        </div>
        <div className={`${tile} bg-mint text-navy`}>
          <Icon name="check" className="h-6 w-6" />
          <p className="mt-6 text-sm font-semibold">Sudah lunas</p>
          <p className="mt-1 text-6xl font-extrabold leading-none">{paid}</p>
          <p className="mt-2 text-sm">{unpaid} belum bayar</p>
        </div>
      </section>

      <section className={`${card} overflow-x-auto p-0`}>
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="font-bold">Status per kamar</h2>
          <span aria-live="polite" className="text-xs font-semibold text-emerald-800">{sent ?? ""}</span>
        </div>
        <table className="mt-3 w-full min-w-[520px] text-sm">
          <caption className="sr-only">Status sewa per kamar, Desember 2026</caption>
          <thead className="text-left text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Kamar</th>
              <th scope="col" className="px-5 py-3 font-semibold">Penghuni</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 font-semibold"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rooms.map((r) => (
              <tr key={r.no} className="transition duration-200 hover:bg-cream/70">
                <td className="px-5 py-4">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-sun text-sm font-extrabold text-navy">{r.no}</span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-xs font-bold text-white" aria-hidden="true">{r.tenant.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                    <span className="font-semibold">{r.tenant}</span>
                  </div>
                </td>
                <td className="px-5 py-4"><PaymentPill status={r.status} /></td>
                <td className="px-5 py-4 text-right">
                  {r.status !== "Lunas" && (
                    <button type="button" onClick={() => { sendReminder(r.no); setSent(`Pengingat dikirim ke kamar ${r.no}`); }} className={btnSecondary}>
                      <Icon name="send" className="h-4 w-4" />Ingatkan
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
