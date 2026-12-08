"use client";
import { useEffect, useState } from "react";
import { Logo } from "./logo";

// Shown once per full page load: the root layout stays mounted across client navigation.
export function Splash() {
  const [show, setShow] = useState(true);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const hide = setTimeout(() => setShow(false), 1600);
    const remove = setTimeout(() => setGone(true), 2100);
    return () => {
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      role="status"
      className={`fixed inset-0 z-[100] grid place-items-center bg-navy transition-opacity duration-500 ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <span className="sr-only">Loading Ya!Kosan</span>
      <div className="flex flex-col items-center gap-6" aria-hidden="true">
        <div className="ya-logo h-24 w-24 rounded-[28px] shadow-[0_20px_50px_-10px_rgba(242,89,59,0.6)]"><Logo className="h-full w-full" /></div>
        <p className="ya-word text-3xl font-extrabold tracking-tight text-white">Ya!Kosan</p>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/15">
          <div className="ya-bar h-full rounded-full bg-sun" />
        </div>
      </div>
    </div>
  );
}
