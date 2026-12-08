"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore, categories, priorities, Priority } from "@/lib/store";
import { Icon, Alert, card, btnPrimary, input, FieldHint } from "@/lib/ui";

export default function NewComplaint() {
  const router = useRouter();
  const { addComplaint } = useStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [priority, setPriority] = useState<Priority>("Sedang");
  const [file, setFile] = useState<File | undefined>();
  const [preview, setPreview] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const empty = title.trim() === "";

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  return (
    <div className="mx-auto max-w-xl space-y-6 pt-2">
      <div>
        <Link href="/tenant/complaints" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy">
          <Icon name="back" className="h-4 w-4" />Kembali
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Lapor kerusakan</h1>
        <p className="mt-1 text-sm text-slate-600">Laporan akan diteruskan ke pemilik kos.</p>
      </div>

      <form
        className={`${card} space-y-6`}
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setTouched(true);
          if (empty) return;
          setBusy(true);
          setError(null);
          const err = await addComplaint({ title: title.trim(), category, priority, photo: file });
          setBusy(false);
          if (err) setError(err);
          else router.push("/tenant/complaints");
        }}
      >
        {error && <Alert>{error}</Alert>}

        <div>
          <label htmlFor="title" className="text-sm font-semibold text-navy">Apa masalahnya?</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="cth. Pipa bocor di kamar mandi"
            aria-invalid={touched && empty}
            aria-describedby="title-hint"
            className={`${input} ${touched && empty ? "border-rose" : ""}`}
          />
          <FieldHint id="title-hint" error={touched && empty}>
            {touched && empty ? "Jelaskan masalahnya supaya pemilik tahu apa yang perlu diperbaiki." : "Judul singkat sudah cukup."}
          </FieldHint>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-navy">Kategori</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={`min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition duration-200 ${category === c ? "bg-coral text-white" : "border border-line bg-white text-slate-700 hover:text-navy"}`}>
                {c}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy">Prioritas</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {priorities.map((p) => (
              <button type="button" key={p} aria-pressed={priority === p} onClick={() => setPriority(p)} className={`min-h-11 cursor-pointer rounded-2xl text-sm font-semibold transition duration-200 ${priority === p ? "bg-navy text-white" : "border border-line bg-white text-slate-700 hover:text-navy"}`}>
                {p}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="photo" className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-navy">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cream"><Icon name="camera" /></span>
            Tambah foto (opsional)
          </label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFile(f);
              setPreview(f ? URL.createObjectURL(f) : undefined);
            }}
          />
          <FieldHint>JPG, PNG, atau WebP, maks 5 MB. Membantu teknisi menyiapkan alat yang tepat.</FieldHint>
          {preview && <img src={preview} alt="Pratinjau foto laporan" className="mt-3 h-40 w-full rounded-2xl object-cover" />}
        </div>

        <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
          <Icon name="send" className="h-4 w-4" />{busy ? "Mengirim…" : "Kirim laporan"}
        </button>
      </form>
    </div>
  );
}
