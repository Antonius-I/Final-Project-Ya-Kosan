"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, IconName, card, btnSecondary } from "./ui";
import { Logo } from "./logo";
import { useStore, Role } from "./store";

export type NavItem = { href: string; label: string; short: string; icon: IconName };

const isActive = (pathname: string, href: string) => pathname === href || (href !== "/tenant" && pathname.startsWith(href));

export function Rail({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { logout } = useStore();
  return (
    <aside className="sticky top-0 hidden h-screen w-24 shrink-0 flex-col items-center gap-3 rounded-r-[32px] bg-navy py-6 text-white lg:flex print:hidden">
      <Link href={items[0].href} aria-label="Ya!Kosan" className="mb-4 block h-12 w-12 rounded-2xl">
        <Logo className="h-full w-full" />
      </Link>
      <nav aria-label="Menu utama" className="flex flex-col gap-2">
        {items.map((i) => {
          const active = isActive(pathname, i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-label={i.label}
              title={i.label}
              aria-current={active ? "page" : undefined}
              className={`grid h-12 w-12 place-items-center rounded-2xl transition duration-200 focus-visible:ring-4 focus-visible:ring-coral/50 ${active ? "bg-white text-navy" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon name={i.icon} />
            </Link>
          );
        })}
      </nav>
      <Link href="/" onClick={logout} aria-label="Keluar" title="Keluar" className="mt-auto grid h-12 w-12 place-items-center rounded-2xl text-white/70 transition hover:bg-white/10 hover:text-white">
        <Icon name="logout" />
      </Link>
    </aside>
  );
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="fixed inset-x-4 bottom-4 z-30 grid gap-1 rounded-3xl bg-navy p-2 shadow-2xl lg:hidden print:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((i) => {
        const active = isActive(pathname, i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition duration-200 ${active ? "bg-white text-navy" : "text-white/80 hover:text-white"}`}>
            <Icon name={i.icon} />
            {i.short}
          </Link>
        );
      })}
    </nav>
  );
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export function TopBar({ role }: { role: Role }) {
  const { notices, session, logout } = useStore();
  const unread = notices.filter((n) => n.to === role && !n.read).length;
  const notifHref = role === "tenant" ? "/tenant/notifications" : "/owner/notifications";
  return (
    <header className="flex items-center justify-between gap-4 px-5 py-5 lg:justify-end lg:px-10 print:hidden">
      <Link href={role === "tenant" ? "/tenant" : "/owner/payments"} className="flex items-center gap-2.5 lg:hidden">
        <Logo className="h-9 w-9" />
        <span className="font-bold tracking-tight">Ya!Kosan</span>
      </Link>
      <div className="flex items-center gap-2">
        <Link href={notifHref} aria-label={`Notifikasi, ${unread} belum dibaca`} className="relative grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white transition hover:border-navy/30">
          <Icon name="bell" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white" aria-hidden="true">{unread}</span>
          )}
        </Link>
        {role === "tenant" ? (
          <Link href="/tenant/profile" aria-label="Profil" className="grid h-11 w-11 place-items-center rounded-2xl bg-navy text-sm font-bold text-white">
            {initials(session?.name ?? "P")}
          </Link>
        ) : (
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy text-sm font-bold text-white" aria-hidden="true">{initials(session?.name ?? "P")}</span>
        )}
        <Link href="/" onClick={logout} className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-600 hover:text-navy lg:hidden">Keluar</Link>
      </div>
    </header>
  );
}

export function NoticeList({ role }: { role: Role }) {
  const { notices, markAllRead } = useStore();
  const list = notices.filter((n) => n.to === role);
  const unread = list.filter((n) => !n.read).length;
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{unread} belum dibaca</p>
        <button type="button" onClick={() => markAllRead(role)} disabled={unread === 0} className={btnSecondary}>Tandai semua dibaca</button>
      </div>
      <ul className="space-y-3">
        {list.map((n) => (
          <li key={n.id} className={`${card} flex items-start gap-4 ${n.read ? "" : "border-coral/40"}`}>
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-slate-300" : "bg-coral"}`} aria-hidden="true" />
            <div>
              <p className="font-semibold">{n.text}</p>
              <p className="mt-1 text-xs text-slate-600">{n.time}{!n.read && <span className="sr-only"> (belum dibaca)</span>}</p>
            </div>
          </li>
        ))}
        {list.length === 0 && <li className="text-sm text-slate-600">Belum ada notifikasi.</li>}
      </ul>
    </section>
  );
}
