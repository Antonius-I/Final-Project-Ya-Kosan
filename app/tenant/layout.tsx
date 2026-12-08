"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Rail, MobileNav, NavItem, TopBar } from "@/lib/shell";
import { useStore } from "@/lib/store";

const nav: NavItem[] = [
  { href: "/tenant", label: "Beranda", short: "Beranda", icon: "home" },
  { href: "/tenant/pay", label: "Bayar sewa", short: "Bayar", icon: "wallet" },
  { href: "/tenant/payments", label: "Riwayat pembayaran", short: "Riwayat", icon: "receipt" },
  { href: "/tenant/complaints", label: "Komplain", short: "Komplain", icon: "wrench" },
];

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  const { ready, session } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/");
    else if (session.role !== "tenant") router.replace("/owner/payments");
  }, [ready, session, router]);

  if (!ready || session?.role !== "tenant") return null;

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-28 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">Lewati ke konten</a>
      <Rail items={nav} />
      <div className="min-w-0 flex-1 pb-32 lg:pb-12">
        <TopBar role="tenant" />
        <main id="main" className="mx-auto max-w-6xl px-5 lg:px-10">{children}</main>
      </div>
      <MobileNav items={nav} />
    </div>
  );
}
