"use client";
import { useState } from "react";
import { useStore, rp, RENT, NewRoom } from "@/lib/store";
import { PaymentPill, Alert, card, btnPrimary, input } from "@/lib/ui";

const emptyForm = { no: "", tenant: "", phone: "", leaseEnd: "", deposit: String(RENT), email: "", password: "" };

export default function Penghuni() {
  const { rooms, addRoom } = useStore();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOk(null);
    if (!form.no.trim() || !form.tenant.trim() || !form.phone.trim() || !form.leaseEnd || !form.email.trim() || !form.password) {
      setError("Semua kolom wajib diisi.");
      return;
    }
    const room: NewRoom = {
      no: form.no.trim(), tenant: form.tenant.trim(), phone: form.phone.trim(), leaseEnd: form.leaseEnd,
      deposit: Number(form.deposit) || RENT, email: form.email.trim(), password: form.password,
    };
    setBusy(true);
    const err = await addRoom(room);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setOk(`Penghuni kamar ${room.no} ditambahkan. Akun login: ${room.email}`);
    setForm(emptyForm);
  };

  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-sm font-semibold text-slate-600">{rooms.length} kamar terisi</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Penghuni <em className="font-semibold italic text-coral">& kamar</em></h1>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} overflow-x-auto p-0 lg:col-span-2`}>
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Daftar penghuni dan kamar</caption>
            <thead className="text-left text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Kamar</th>
                <th scope="col" className="px-5 py-3 font-semibold">Penghuni</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold">Berakhir</th>
                <th scope="col" className="px-5 py-3 font-semibold">Deposit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rooms.map((r) => (
                <tr key={r.no} className="hover:bg-cream/70">
                  <td className="px-5 py-4 font-extrabold">{r.no}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold">{r.tenant}</p>
                    <p className="text-xs text-slate-600">{r.phone}</p>
                  </td>
                  <td className="px-5 py-4"><PaymentPill status={r.status} /></td>
                  <td className="px-5 py-4">{r.leaseEnd}</td>
                  <td className="px-5 py-4">{rp(r.deposit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <form className={`${card} space-y-4`} onSubmit={submit} noValidate>
          <h2 className="font-bold">Tambah penghuni</h2>
          {error && <Alert>{error}</Alert>}
          {ok && <p role="status" className="rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{ok}</p>}
          {([
            ["no", "Nomor kamar", "cth. 05", "text"],
            ["tenant", "Nama penghuni", "Nama lengkap", "text"],
            ["phone", "Telepon", "0812-xxxx-xxxx", "tel"],
            ["leaseEnd", "Berakhir sewa", "", "date"],
            ["deposit", "Deposit (Rp)", "", "text"],
            ["email", "Email akun penghuni", "nama@email.com", "email"],
            ["password", "Kata sandi awal", "Minimal 8 karakter", "password"],
          ] as const).map(([k, label, ph, type]) => (
            <div key={k}>
              <label htmlFor={`f-${k}`} className="text-sm font-semibold text-navy">{label}</label>
              <input
                id={`f-${k}`}
                type={type}
                value={form[k]}
                onChange={set(k)}
                placeholder={ph}
                inputMode={k === "deposit" ? "numeric" : undefined}
                autoComplete={k === "password" ? "new-password" : undefined}
                className={input}
              />
            </div>
          ))}
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Menyimpan…" : "Simpan penghuni"}</button>
        </form>
      </div>
    </div>
  );
}
