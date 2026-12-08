"use client";
import Link from "next/link";
import { useStore, rp, RENT, DUE } from "@/lib/store";
import { PaymentPill, StatusPill, Icon, Ring, LineChart, BarChart, card, tile, btnPrimary, btnSecondary } from "@/lib/ui";

const electricity = [4.2, 3.9, 5.1, 4.7, 6.0, 5.4, 4.8, 3.6, 4.4, 5.9, 6.3, 5.0, 4.1, 4.6];
const weekUsage = [11, 14, 9, 16, 13, 18, 12];
const weekDays = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

export default function TenantHome() {
  const { session, myRoom, rentPaid, complaints, payments, announcements } = useStore();
  const mine = complaints;
  const open = mine.filter((c) => c.status !== "Selesai").length;
  const months = payments.length;
  const firstName = session?.name ?? "Penghuni";

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-600">Selasa, 8 Des 2026 · Kamar {myRoom ?? "-"} · Kos Melati</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">
            Halo, {firstName} — <em className="font-semibold italic text-coral">jaga pembayaran tetap tepat waktu</em>
          </h1>
        </div>
        <div className="flex gap-2">
          <Link href="/tenant/complaints/new" className={btnSecondary}>
            <Icon name="plus" className="h-4 w-4" />Lapor
          </Link>
          {!rentPaid && <Link href="/tenant/pay" className={btnPrimary}>Bayar sewa</Link>}
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={`${tile} bg-coral text-white`}>
          <div className="relative flex items-center justify-between">
            <span className="text-sm font-semibold text-white/90">Streak lunas</span>
            <Icon name="flame" className="h-6 w-6" />
          </div>
          <p className="relative mt-6 text-7xl font-extrabold leading-none">{months}</p>
          <p className="relative mt-1 text-sm text-white/90">bulan berturut-turut</p>
          <div className="relative mt-6 grid grid-cols-6 gap-1.5" aria-label={`${Math.min(months, 6)} dari 6 bulan terakhir`}>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-2 rounded-full ${i < months ? "bg-white" : "bg-white/30"}`} />)}
          </div>
        </div>

        <div className={`${card} md:col-span-2`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-600">Pemakaian listrik</p>
              <p className="mt-1 text-3xl font-extrabold">5,0 <span className="text-base font-semibold text-slate-600">kWh/hari</span></p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">▼ 8% dari bulan lalu</span>
          </div>
          <div className="mt-4 h-36">
            <LineChart values={electricity} color="#F2593B" label="Pemakaian listrik 14 hari terakhir" />
          </div>
          <p className="mt-2 text-xs text-slate-500">14 hari terakhir</p>
        </div>

        <div className={`${tile} bg-navy text-white`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/80">Sewa tahun ini</span>
            <PaymentPill status={rentPaid ? "Lunas" : "Belum bayar"} />
          </div>
          <div className="mt-5 flex items-center gap-5">
            <div className="relative grid place-items-center">
              <Ring value={Math.round((months / 12) * 100)} size={116} stroke={12} />
              <span className="absolute text-2xl font-extrabold">{Math.round((months / 12) * 100)}%</span>
            </div>
            <div>
              <p className="text-sm text-white/80">{months} dari 12 bulan</p>
              <p className="mt-1 text-sm font-semibold text-sun">{rentPaid ? "Desember sudah lunas" : `Desember jatuh tempo ${DUE}`}</p>
            </div>
          </div>
        </div>

        <div className={`${tile} bg-sun text-navy md:col-span-2`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Tagihan berikutnya</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">{rp(RENT)}</p>
              <p className="mt-1 text-sm">{rentPaid ? "Lunas untuk Desember 2026" : `Jatuh tempo ${DUE}`}</p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white/60 px-3 py-2 text-sm font-semibold">
              <Icon name="calendar" className="h-4 w-4" />Kamar {myRoom ?? "-"}
            </div>
          </div>
          {!rentPaid && (
            <Link href="/tenant/pay" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-navy px-5 py-3 text-sm font-semibold text-white transition hover:bg-navy/90">
              <Icon name="play" className="h-4 w-4" />Bayar sekarang
            </Link>
          )}
        </div>

        <div className={`${card} md:col-span-1`}>
          <p className="text-sm font-semibold text-slate-600">Air & listrik minggu ini</p>
          <p className="mt-1 text-2xl font-extrabold">Puncak di Sabtu</p>
          <div className="mt-4">
            <BarChart values={weekUsage} labels={weekDays} highlight={5} label="Pemakaian harian minggu ini, puncak di hari Sabtu" />
          </div>
        </div>

        <div className={`${card} md:col-span-2`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold">Komplain saya</h2>
              <p className="text-sm text-slate-600">{open} masih berjalan</p>
            </div>
            <Link href="/tenant/complaints" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-coral hover:underline">
              Lihat semua <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {mine.slice(0, 3).map((c) => (
              <li key={c.id}>
                <Link href={`/tenant/complaints/detail?id=${c.id}`} className="flex items-center gap-4 rounded-xl py-3 transition hover:bg-cream/60">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream text-navy" aria-hidden="true"><Icon name="wrench" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.title}</p>
                    <p className="text-xs text-slate-600">{c.category} · {c.time}</p>
                  </div>
                  <StatusPill status={c.status} />
                </Link>
              </li>
            ))}
            {mine.length === 0 && <li className="py-3 text-sm text-slate-600">Belum ada komplain.</li>}
          </ul>
        </div>

        <div className={`${card} md:col-span-1`}>
          <h2 className="font-bold">Pengumuman gedung</h2>
          <ul className="mt-4 space-y-3">
            {announcements.slice(0, 3).map((a) => (
              <li key={a.id} className="rounded-2xl border border-line bg-cream/50 p-3">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-xs text-slate-600">{a.body}</p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{a.date}</p>
              </li>
            ))}
            {announcements.length === 0 && <li className="text-sm text-slate-600">Belum ada pengumuman.</li>}
          </ul>
        </div>
      </section>
    </div>
  );
}
