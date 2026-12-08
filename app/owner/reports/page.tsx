"use client";
import { useStore, rp, RENT } from "@/lib/store";
import { Icon, LineChart, card, tile, btnPrimary } from "@/lib/ui";

const trend = [4.5, 5.0, 4.5, 6.0, 5.5, 6.0];
const months = ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"];

export default function Laporan() {
  const { rooms, complaints } = useStore();
  const paid = rooms.filter((r) => r.status === "Lunas").length;
  const outstanding = (rooms.length - paid) * RENT;
  const openComplaints = complaints.filter((c) => c.status !== "Selesai").length;

  const downloadCsv = () => {
    const head = ["Kamar", "Penghuni", "Telepon", "Status", "Berakhir sewa", "Deposit"];
    const body = rooms.map((r) => [r.no, r.tenant, r.phone, r.status, r.leaseEnd, String(r.deposit)]
      .map((v) => `"${v.replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-ya-kosan-desember-2026.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-600">Desember 2026</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Laporan <em className="font-semibold italic text-coral">bulanan</em></h1>
        </div>
        <button type="button" onClick={downloadCsv} className={btnPrimary}>
          <Icon name="download" className="h-4 w-4" />Unduh CSV
        </button>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className={`${tile} bg-navy text-white`}>
          <p className="text-sm font-semibold text-white/80">Sudah masuk</p>
          <p className="mt-3 text-3xl font-extrabold">{rp(paid * RENT)}</p>
          <p className="mt-1 text-sm text-white/80">{paid} kamar lunas</p>
        </div>
        <div className={`${tile} bg-coral text-white`}>
          <p className="text-sm font-semibold text-white/90">Belum masuk</p>
          <p className="mt-3 text-3xl font-extrabold">{rp(outstanding)}</p>
          <p className="mt-1 text-sm text-white/90">{rooms.length - paid} kamar</p>
        </div>
        <div className={`${tile} bg-sun text-navy`}>
          <p className="text-sm font-semibold">Komplain terbuka</p>
          <p className="mt-3 text-3xl font-extrabold">{openComplaints}</p>
          <p className="mt-1 text-sm">dari {complaints.length} laporan</p>
        </div>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-bold">Tren koleksi 6 bulan</h2>
            <p className="text-xs text-slate-600">Data contoh, belum dari riwayat sebenarnya.</p>
          </div>
        </div>
        <div className="mt-4 h-40">
          <LineChart values={trend} color="#F2593B" label="Tren koleksi sewa enam bulan terakhir, data contoh" />
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-600">
          {months.map((m) => <span key={m}>{m}</span>)}
        </div>
      </section>
    </div>
  );
}
