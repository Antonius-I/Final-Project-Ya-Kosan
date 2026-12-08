"use client";
import { useEffect } from "react";

// Registers the service worker only in production builds, so dev reloads are never served stale files.
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
