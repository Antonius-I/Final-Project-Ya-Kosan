"use client";
import { useState } from "react";
import { useStore, Complaint, ComplaintStatus, complaintStatuses } from "@/lib/store";
import { StatusPill, PriorityPill, card, btnPrimary, input } from "@/lib/ui";

export default function ComplaintHandling() {
  const { complaints } = useStore();
  const count = (s: ComplaintStatus) => complaints.filter((c) => c.status === s).length;

  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-sm font-semibold text-slate-600">{complaints.length} komplain</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Tangani <em className="font-semibold italic text-coral">komplain</em></h1>
      </header>

      <section aria-label="Ringkasan" className="grid grid-cols-3 gap-3">
        {complaintStatuses.map((s) => (
          <div key={s} className={card}>
            <p className="text-xs font-semibold text-slate-600">{s}</p>
            <p className="mt-1 text-2xl font-extrabold">{count(s)}</p>
          </div>
        ))}
      </section>

      <ul className="space-y-3">
        {complaints.map((c) => <ComplaintRow key={c.id} c={c} />)}
      </ul>
    </div>
  );
}

function ComplaintRow({ c }: { c: Complaint }) {
  const { setStatus, assign } = useStore();
  const [tech, setTech] = useState(c.technician ?? "");
  const [cost, setCost] = useState(c.cost ? String(c.cost) : "");

  return (
    <li className={card}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityPill priority={c.priority} />
            <span className="text-xs text-slate-600">Kamar {c.room} · {c.category} · {c.time}</span>
          </div>
          <p className="mt-2 font-semibold">{c.title}</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <span className="sr-only md:not-sr-only">Status</span>
            <select value={c.status} onChange={(e) => setStatus(c.id, e.target.value as ComplaintStatus)} className={`${input} mt-0 w-44 cursor-pointer py-2.5 text-navy`}>
              {complaintStatuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <StatusPill status={c.status} />
        </div>
      </div>

      <details className="mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-coral">Detail, teknisi, dan riwayat</summary>
        {c.photo && <img src={c.photo} alt={`Foto: ${c.title}`} className="mt-3 h-40 w-full rounded-2xl object-cover" />}
        <form
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(e) => { e.preventDefault(); assign(c.id, tech.trim(), Number(cost) || 0); }}
        >
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Teknisi</span>
            <input value={tech} onChange={(e) => setTech(e.target.value)} placeholder="Nama teknisi" className={input} />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Estimasi biaya (Rp)</span>
            <input value={cost} onChange={(e) => setCost(e.target.value)} inputMode="numeric" placeholder="0" className={input} />
          </label>
          <button type="submit" disabled={!tech.trim()} className={btnPrimary}>Tugaskan</button>
        </form>
        <ol className="mt-4 space-y-3 border-l border-line pl-5">
          {c.timeline.map((t, i) => (
            <li key={i}>
              <p className="text-sm font-semibold">{t.text}</p>
              <p className="text-xs text-slate-600">{t.at}</p>
            </li>
          ))}
        </ol>
      </details>
    </li>
  );
}
