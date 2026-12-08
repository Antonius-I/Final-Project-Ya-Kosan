"use client";
import { NoticeList } from "@/lib/shell";

export default function NotifikasiPenghuni() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 pt-2 pb-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Notifikasi</h1>
      <NoticeList role="tenant" />
    </div>
  );
}
