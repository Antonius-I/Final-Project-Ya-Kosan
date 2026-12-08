"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, IconName, btnPrimary, input, Alert } from "@/lib/ui";
import { Logo } from "@/lib/logo";
import { useStore, Role } from "@/lib/store";

const roles: { value: Role; label: string; hint: string; icon: IconName }[] = [
  { value: "tenant", label: "Penghuni", hint: "Bayar sewa dan lapor kerusakan", icon: "home" },
  { value: "owner", label: "Pemilik", hint: "Pantau kamar dan komplain", icon: "users" },
];

export default function Login() {
  const router = useRouter();
  const { login } = useStore();
  const [role, setRole] = useState<Role>("tenant");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length === 0) {
      setError("Masukkan email dan kata sandi.");
      return;
    }
    setBusy(true);
    setError(null);
    const err = await login(role, email.trim(), password);
    setBusy(false);
    if (err) setError(err);
    else router.push(role === "tenant" ? "/tenant" : "/owner/payments");
  };

  return (
    <main id="main" className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <Logo className="h-[70vmin] w-[70vmin] opacity-[0.06]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-coral/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-sun/30 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <Logo className="h-12 w-12" />
          <span className="text-xl font-extrabold tracking-tight">Ya!Kosan</span>
        </div>

        <div className="rounded-[28px] border border-line bg-white/95 p-7 shadow-[0_20px_60px_-20px_rgba(21,25,43,0.25)] backdrop-blur sm:p-9">
          <h1 className="text-3xl font-extrabold tracking-tight">Selamat datang</h1>
          <p className="mt-2 text-sm text-slate-600">Bayar sewa dan laporkan kerusakan gedung dalam satu aplikasi.</p>

          <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
            {error && <Alert>{error}</Alert>}
            <fieldset>
              <legend className="text-sm font-semibold text-navy">Masuk sebagai</legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {roles.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    aria-pressed={role === r.value}
                    onClick={() => setRole(r.value)}
                    className={`flex min-h-11 cursor-pointer flex-col items-start gap-1 rounded-2xl border-2 p-4 text-left transition duration-200 ${role === r.value ? "border-coral bg-coral/5" : "border-line hover:border-navy/30"}`}
                  >
                    <Icon name={r.icon} className="h-5 w-5" />
                    <span className="font-semibold">{r.label}</span>
                    <span className="text-xs text-slate-600">{r.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="email" className="text-sm font-semibold text-navy">Email</label>
              <input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={input} />
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-semibold text-navy">Kata sandi</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Kata sandi" className={input} />
            </div>
            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Memeriksa…" : "Masuk"}</button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-slate-600">Akun dibuat oleh pemilik kos.</p>
      </div>
    </main>
  );
}
