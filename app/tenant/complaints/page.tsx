"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore, ComplaintStatus, complaintStatuses } from "@/lib/store";
import { StatusPill, PriorityPill, Icon, card, btnPrimary } from "@/lib/ui";

const filters = ["Semua", ...complaintStatuses] as const;

export default function MyComplaints() {
  const { complaints } = useStore();
  const [filter, setFilter] = useState<(typeof filters)[number]>("Semua");
  const mine = complaints;
  const list = mine.filter((c) => filter === "Semua" || c.status === (filter as ComplaintStatus));

  return (
    <div className="space-y-6 pb-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Komplain saya</h1>
          <p className="mt-1 text-sm text-slate-600">{mine.length} laporan dari kamar kamu</p>
        </div>
        <Link href="/tenant/complaints/new" className={`${btnPrimary} hidden sm:inline-flex`}>
          <Icon name="plus" className="h-4 w-4" />Lapor baru
        </Link>
      </div>

      <div role="group" aria-label="Filter status" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`min-h-11 shrink-0 cursor-pointer rounded-full px-4 text-sm font-semibold transition duration-200 ${filter === f ? "bg-navy text-white" : "border border-line bg-white text-slate-700 hover:text-navy"}`}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((c) => (
          <li key={c.id}>
            <Link href={`/tenant/complaints/detail?id=${c.id}`} className={`${card} block transition duration-200 hover:border-navy/30`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{c.category} · {c.time}</p>
                </div>
                <PriorityPill priority={c.priority} />
              </div>
              <div className="mt-4"><StatusPill status={c.status} /></div>
            </Link>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-slate-600">Tidak ada komplain dengan status ini.</li>}
      </ul>

      <Link href="/tenant/complaints/new" className={`${btnPrimary} fixed bottom-32 right-5 z-20 shadow-xl sm:hidden`}>
        <Icon name="plus" className="h-4 w-4" />Lapor baru
      </Link>
    </div>
  );
}
