"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon, card, btnPrimary, PaymentPill } from "@/lib/ui";

export default function Profil() {
  const { session, rooms, rentPaid, requestExtension } = useStore();
  const [asked, setAsked] = useState(false);
  const room = rooms[0];
  if (!room) return null;

  const rows: [string, string][] = [
    ["Nomor kamar", room.no],
    ["Nama penghuni", room.tenant],
    ["Telepon", room.phone],
    ["Tanggal masuk", room.moveIn],
    ["Berakhir sewa", room.leaseEnd],
    ["Deposit", `Rp${room.deposit.toLocaleString("id-ID")}`],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6 pt-2 pb-6">
      <header className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-3xl bg-navy text-xl font-extrabold text-white" aria-hidden="true">
          {(session?.name ?? "P").slice(0, 2).toUpperCase()}
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{session?.name ?? "Penghuni"}</h1>
          <p className="text-sm text-slate-600">{session?.email}</p>
        </div>
      </header>

      <section className={card}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Kontrak sewa</h2>
          <PaymentPill status={rentPaid ? "Lunas" : "Belum bayar"} />
        </div>
        <dl className="mt-4 divide-y divide-line">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-600">{k}</dt>
              <dd className="text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${card} space-y-3`}>
        <h2 className="font-bold">Perpanjang sewa</h2>
        <p className="text-sm text-slate-600">Kontrak kamu berakhir {room.leaseEnd}. Ajukan perpanjangan dan pemilik akan menghubungi kamu.</p>
        <button
          type="button"
          onClick={() => { setAsked(true); requestExtension(); }}
          disabled={asked}
          className={`${btnPrimary} w-full`}
        >
          <Icon name="send" className="h-4 w-4" />{asked ? "Permintaan terkirim" : "Ajukan perpanjangan"}
        </button>
      </section>
    </div>
  );
}
