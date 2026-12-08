"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Rail, MobileNav, NavItem, TopBar } from "@/lib/shell";
import { useStore } from "@/lib/store";

const nav: NavItem[] = [
  { href: "/owner/payments", label: "Pembayaran", short: "Bayar", icon: "chart" },
  { href: "/owner/rooms", label: "Penghuni & kamar", short: "Penghuni", icon: "users" },
  { href: "/owner/complaints", label: "Komplain", short: "Komplain", icon: "wrench" },
  { href: "/owner/reports", label: "Laporan", short: "Laporan", icon: "file" },
  { href: "/owner/announcements", label: "Pengumuman", short: "Info", icon: "megaphone" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const { ready, session } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/");
    else if (session.role !== "owner") router.replace("/tenant");
  }, [ready, session, router]);

  if (!ready || session?.role !== "owner") return null;

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-28 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">Lewati ke konten</a>
      <Rail items={nav} />
      <div className="min-w-0 flex-1 pb-32 lg:pb-12">
        <TopBar role="owner" />
        <main id="main" className="mx-auto max-w-6xl px-5 lg:px-10">{children}</main>
      </div>
      <MobileNav items={nav} />
    </div>
  );
}
