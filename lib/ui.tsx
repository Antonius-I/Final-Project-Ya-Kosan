import type { PayStatus, ComplaintStatus, Priority } from "./store";

export type IconName =
  | "home" | "wallet" | "receipt" | "wrench" | "chart" | "users" | "file" | "megaphone" | "bell" | "user"
  | "flame" | "play" | "calendar" | "qr" | "bank" | "phone" | "check" | "back" | "plus" | "logout"
  | "alert" | "arrow" | "camera" | "send" | "download" | "printer" | "x";

const paths: Record<IconName, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  wrench: <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-2 2-1.9-1.9-2.6 2.6-2.2-2.2 2.6-2.6A4 4 0 0 1 14.7 6.3z" />,
  chart: <path d="M3 3v18h18M7 14l4-4 3 3 5-6" />,
  users: <><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6" /></>,
  file: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h8" /></>,
  megaphone: <path d="M3 11v3a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8" />,
  bell: <path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  flame: <path d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z" />,
  play: <path d="M6 4l14 8-14 8z" />,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h3M20 17v4" /></>,
  bank: <path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" />,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  check: <path d="m5 12 5 5L20 7" />,
  back: <path d="M19 12H5M12 19l-7-7 7-7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  camera: <><path d="M4 7h3l2-3h6l2 3h3v13H4z" /><circle cx="12" cy="13" r="4" /></>,
  send: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />,
  download: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  printer: <path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const pill = "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold";

export function PaymentPill({ status }: { status: PayStatus }) {
  const cls = {
    Lunas: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
    "Belum bayar": "bg-amber-50 text-amber-900 ring-1 ring-amber-300",
    Terlambat: "bg-red-50 text-rose ring-1 ring-red-200",
  }[status];
  return <span className={`${pill} ${cls}`}><span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{status}</span>;
}

export function StatusPill({ status }: { status: ComplaintStatus }) {
  const cls = {
    Diterima: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    "Dalam proses": "bg-amber-50 text-amber-900 ring-1 ring-amber-300",
    Selesai: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  }[status];
  return <span className={`${pill} ${cls}`}><span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{status}</span>;
}

export function PriorityPill({ priority }: { priority: Priority }) {
  const cls = {
    Tinggi: "bg-rose text-white",
    Sedang: "bg-sun text-navy",
    Rendah: "bg-slate-200 text-slate-800",
  }[priority];
  return <span className={`${pill} ${cls}`}>{priority}</span>;
}

export const card = "rounded-3xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(21,25,43,0.05)]";
export const tile = "relative overflow-hidden rounded-[28px] p-6 shadow-[0_12px_30px_-18px_rgba(21,25,43,0.35)]";
export const btnPrimary = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-navy px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-navy/90 active:scale-[0.99] focus-visible:ring-4 focus-visible:ring-coral/40 disabled:cursor-not-allowed disabled:opacity-50";
export const btnSecondary = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-line bg-white px-5 py-3 text-sm font-semibold text-navy transition duration-200 hover:border-navy/30 focus-visible:ring-4 focus-visible:ring-coral/40 disabled:cursor-not-allowed disabled:opacity-50";
export const input = "mt-1.5 min-h-11 w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-500 focus:border-coral focus:ring-4 focus:ring-coral/15";

export function FieldHint({ id, children, error = false }: { id?: string; children: React.ReactNode; error?: boolean }) {
  return <p id={id} className={`mt-2 text-xs ${error ? "text-rose" : "text-slate-600"}`}>{children}</p>;
}

export function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-rose">
      <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function Ring({ value, size = 120, stroke = 12, tone = "#F2593B", track = "rgba(255,255,255,0.15)" }: { value: number; size?: number; stroke?: number; tone?: string; track?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
    </svg>
  );
}

export function LineChart({ values, color = "#15192B", label }: { values: number[]; color?: string; label: string }) {
  const w = 600, h = 140, pad = 10;
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, pad + (1 - (v - min) / (max - min || 1)) * (h - 2 * pad)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-full w-full" role="img" aria-label={label}>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill={color} fillOpacity="0.1" />
      <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function BarChart({ values, labels, highlight, label }: { values: number[]; labels: string[]; highlight?: number; label: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-48 items-end gap-3" role="img" aria-label={label}>
      {values.map((v, i) => (
        <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
          <div className="flex w-full flex-1 items-end">
            <div className={`w-full rounded-full transition duration-300 ${i === highlight ? "bg-coral" : "bg-navy/85"}`} style={{ height: `${(v / max) * 100}%` }} />
          </div>
          <span className="text-xs text-slate-600">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
