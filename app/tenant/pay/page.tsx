"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore, rp, RENT, Method, methods } from "@/lib/store";
import { Icon, Alert, card } from "@/lib/ui";
import DepotOrderButton from "@/components/ui/depot-order-button";

const info: Record<Method, { hint: string; icon: "qr" | "bank" | "phone" }> = {
  QRIS: { hint: "Scan dengan aplikasi e-wallet atau m-banking", icon: "qr" },
  "Virtual account": { hint: "BCA, Mandiri, BNI, BRI", icon: "bank" },
  "E-wallet": { hint: "GoPay, OVO, DANA, ShopeePay", icon: "phone" },
};

export default function PayRent() {
  const { rentPaid, payRent, myRoom } = useStore();
  const [wasPaid] = useState(rentPaid);
  const [method, setMethod] = useState<Method>("QRIS");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-xl space-y-6 pt-2">
      <div>
        <Link href="/tenant" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
          <Icon name="back" className="h-4 w-4" />Kembali
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Bayar sewa</h1>
      </div>

      <div className={`${card} flex items-center justify-between`}>
        <div>
          <p className="text-sm text-slate-600">Desember 2026</p>
          <p className="text-2xl font-extrabold">{rp(RENT)}</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">Kamar {myRoom ?? "-"}</span>
      </div>

      {wasPaid ? (
        <div className={`${card} space-y-3`}>
          <p className="font-semibold">Sewa Desember sudah lunas.</p>
          <Link href="/tenant/payments" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-coral hover:underline">
            Lihat riwayat dan kwitansi <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-semibold text-navy">Metode pembayaran</legend>
            {methods.map((m) => {
              const selected = method === m;
              return (
                <label
                  key={m}
                  className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 bg-white p-4 transition duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-coral/40 ${selected ? "border-coral shadow-md" : "border-line hover:border-navy/30"}`}
                >
                  <input type="radio" name="method" value={m} checked={selected} onChange={() => setMethod(m)} className="sr-only" />
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream text-navy">
                    <Icon name={info[m].icon} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">{m}</span>
                    <span className="block text-xs text-slate-600">{info[m].hint}</span>
                  </span>
                  <span className={`grid h-6 w-6 place-items-center rounded-full border-2 ${selected ? "border-coral bg-coral" : "border-slate-400"}`} aria-hidden="true">
                    {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {error && <Alert>{error}</Alert>}

          <div className="flex justify-center rounded-[28px] bg-[#fbf7f0] px-6 py-8 shadow-[0_24px_60px_-30px_rgba(60,40,20,0.35)]">
            <DepotOrderButton
              label="Bayar sekarang"
              doneLabel="Lunas"
              doneMessage="Pembayaran berhasil. Kwitansi tersedia di riwayat."
              onOrder={() => {
                setError(null);
                payRent(method).then((err) => { if (err) setError(err); });
              }}
            />
          </div>

          {rentPaid && (
            <Link href="/tenant/payments" className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-coral hover:underline">
              Lihat kwitansi <Icon name="arrow" className="h-4 w-4" />
            </Link>
          )}
        </>
      )}
    </div>
  );
}
