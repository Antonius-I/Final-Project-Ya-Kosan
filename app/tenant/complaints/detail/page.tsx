"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { Icon, StatusPill, PriorityPill, card } from "@/lib/ui";

function Detail() {
  const id = Number(useSearchParams().get("id"));
  const { complaints } = useStore();
  const c = complaints.find((x) => x.id === id);

  if (!c) {
    return (
      <div className="mx-auto max-w-xl space-y-4 pt-2">
        <Link href="/tenant/complaints" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
          <Icon name="back" className="h-4 w-4" />Kembali
        </Link>
        <p className="text-sm text-slate-600">Komplain tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 pt-2">
      <Link href="/tenant/complaints" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
        <Icon name="back" className="h-4 w-4" />Komplain saya
      </Link>

      <div className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={c.status} />
          <PriorityPill priority={c.priority} />
          <span className="text-xs text-slate-600">{c.category} · {c.time}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">{c.title}</h1>
        {c.photo && <img src={c.photo} alt={`Foto: ${c.title}`} className="h-56 w-full rounded-2xl object-cover" />}
        {c.technician && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-cream p-3"><dt className="text-slate-600">Teknisi</dt><dd className="font-semibold">{c.technician}</dd></div>
            <div className="rounded-2xl bg-cream p-3"><dt className="text-slate-600">Estimasi biaya</dt><dd className="font-semibold">{c.cost ? `Rp${c.cost.toLocaleString("id-ID")}` : "Belum ditetapkan"}</dd></div>
          </dl>
        )}
      </div>

      <section className={card}>
        <h2 className="font-bold">Riwayat status</h2>
        <ol className="mt-4 space-y-4">
          {c.timeline.map((t, i) => (
            <li key={i} className="relative pl-6">
              <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-coral" aria-hidden="true" />
              {i < c.timeline.length - 1 && <span className="absolute left-[4px] top-4 h-full w-px bg-line" aria-hidden="true" />}
              <p className="text-sm font-semibold">{t.text}</p>
              <p className="text-xs text-slate-600">{t.at}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default function DetailKomplain() {
  return (
    <Suspense fallback={null}>
      <Detail />
    </Suspense>
  );
}
