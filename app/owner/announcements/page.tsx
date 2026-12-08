"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { card, btnPrimary, input, FieldHint } from "@/lib/ui";

export default function Pengumuman() {
  const { announcements, addAnnouncement } = useStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState(false);

  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-sm font-semibold text-slate-600">{announcements.length} pengumuman</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Pengumuman <em className="font-semibold italic text-coral">gedung</em></h1>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <form
          className={`${card} space-y-4 lg:col-span-1`}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim() || !body.trim()) { setErr(true); return; }
            addAnnouncement(title.trim(), body.trim());
            setTitle(""); setBody(""); setErr(false);
          }}
        >
          <h2 className="font-bold">Buat pengumuman</h2>
          <div>
            <label htmlFor="ann-title" className="text-sm font-semibold text-navy">Judul</label>
            <input id="ann-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="cth. Air mati sebentar" aria-invalid={err && !title.trim()} className={input} />
          </div>
          <div>
            <label htmlFor="ann-body" className="text-sm font-semibold text-navy">Isi</label>
            <textarea id="ann-body" value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="Tulis detail untuk penghuni" aria-describedby="ann-hint" aria-invalid={err && !body.trim()} className={`${input} resize-none`} />
            <FieldHint id="ann-hint" error={err}>{err ? "Judul dan isi wajib diisi." : "Akan muncul di beranda semua penghuni."}</FieldHint>
          </div>
          <button type="submit" className={`${btnPrimary} w-full`}>Kirim ke penghuni</button>
        </form>

        <ul className="space-y-3 lg:col-span-2">
          {announcements.map((a) => (
            <li key={a.id} className={card}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{a.date}</p>
              <p className="mt-1 font-bold">{a.title}</p>
              <p className="mt-1 text-sm text-slate-600">{a.body}</p>
            </li>
          ))}
          {announcements.length === 0 && <li className="text-sm text-slate-600">Belum ada pengumuman.</li>}
        </ul>
      </div>
    </div>
  );
}
