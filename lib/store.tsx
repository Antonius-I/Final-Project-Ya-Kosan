"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "./api";

export type Role = "tenant" | "owner";
export type Session = { role: Role; name: string; email: string; room: string | null };
export type PayStatus = "Lunas" | "Belum bayar" | "Terlambat";
export type ComplaintStatus = "Diterima" | "Dalam proses" | "Selesai";
export type Priority = "Tinggi" | "Sedang" | "Rendah";
export type Method = "QRIS" | "Virtual account" | "E-wallet";

export type Room = { no: string; tenant: string; phone: string; status: PayStatus; moveIn: string; leaseEnd: string; deposit: number };
export type Payment = { id: number; period: string; amount: number; method: Method; date: string; ref: string };
export type TimelineEvent = { at: string; text: string };
export type Complaint = {
  id: number; title: string; category: string; room: string; priority: Priority; status: ComplaintStatus;
  time: string; photo?: string | null; technician?: string | null; cost?: number | null; timeline: TimelineEvent[];
};
export type Announcement = { id: number; title: string; body: string; date: string };
export type Notice = { id: number; to: Role; text: string; time: string; read: boolean };
export type NewRoom = { no: string; tenant: string; phone: string; leaseEnd: string; deposit: number; email: string; password: string };

export const RENT = 1500000;
export const DUE = "10 Des 2026";
export const categories = ["Saluran air", "Listrik", "Peralatan", "Hama"];
export const methods: Method[] = ["QRIS", "Virtual account", "E-wallet"];
export const complaintStatuses: ComplaintStatus[] = ["Diterima", "Dalam proses", "Selesai"];
export const priorities: Priority[] = ["Rendah", "Sedang", "Tinggi"];
export const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

type State = {
  user: { role: Role; name: string; email: string; room_no: string | null };
  rooms: Room[];
  payments: Payment[];
  complaints: Complaint[];
  announcements: Announcement[];
  notices: Notice[];
};

const errText = (e: unknown) => (e instanceof Error ? e.message : "Terjadi kesalahan.");

type Store = {
  ready: boolean;
  session: Session | null;
  myRoom: string | null;
  login: (role: Role, email: string, password: string) => Promise<string | null>;
  logout: () => void;
  rooms: Room[];
  rentPaid: boolean;
  payments: Payment[];
  payRent: (method: Method) => Promise<string | null>;
  addRoom: (r: NewRoom) => Promise<string | null>;
  sendReminder: (no: string) => Promise<void>;
  complaints: Complaint[];
  addComplaint: (c: { title: string; category: string; priority: Priority; photo?: File }) => Promise<string | null>;
  setStatus: (id: number, status: ComplaintStatus) => Promise<void>;
  assign: (id: number, technician: string, cost: number) => Promise<void>;
  announcements: Announcement[];
  addAnnouncement: (title: string, body: string) => Promise<void>;
  notices: Notice[];
  markAllRead: (role: Role) => Promise<void>;
  requestExtension: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const loadState = async () => {
    const s = await api<State>("/state");
    setSession({ role: s.user.role, name: s.user.name, email: s.user.email, room: s.user.room_no });
    setRooms(s.rooms);
    setPayments(s.payments);
    setComplaints(s.complaints);
    setAnnouncements(s.announcements);
    setNotices(s.notices);
  };

  useEffect(() => {
    let alive = true;
    loadState()
      .catch(() => setSession(null))
      .finally(() => { if (alive) setReady(true); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const mutate = async (path: string, body: unknown) => {
    await api(path, { body });
    await loadState();
  };
  /* Errors show as a toast: for actions the page does not wait on. */
  const quiet = async (fn: () => Promise<void>) => {
    try { await fn(); } catch (e) { setToast(errText(e)); }
  };
  /* Errors are returned: for forms that show the message next to the field. */
  const inline = async (fn: () => Promise<void>): Promise<string | null> => {
    try { await fn(); return null; } catch (e) { return errText(e); }
  };

  const login = (role: Role, email: string, password: string) =>
    inline(async () => {
      await api("/login", { body: { role, email, password } });
      await loadState();
    });

  const logout = () => {
    api("/logout", { body: {} }).catch(() => {});
    setSession(null);
    setRooms([]);
    setPayments([]);
    setComplaints([]);
    setAnnouncements([]);
    setNotices([]);
  };

  const payRent = (method: Method) => inline(() => mutate("/payments", { method }));
  const addRoom = (r: NewRoom) => inline(() => mutate("/rooms", r));
  const sendReminder = (no: string) => quiet(() => mutate("/reminders", { no }));

  const addComplaint = (c: { title: string; category: string; priority: Priority; photo?: File }) =>
    inline(async () => {
      const fd = new FormData();
      fd.append("title", c.title);
      fd.append("category", c.category);
      fd.append("priority", c.priority);
      if (c.photo) fd.append("photo", c.photo);
      await api("/complaints", { form: fd });
      await loadState();
    });

  const setStatus = (id: number, status: ComplaintStatus) => quiet(() => mutate(`/complaints/${id}/status`, { status }));
  const assign = (id: number, technician: string, cost: number) =>
    quiet(() => mutate(`/complaints/${id}/assign`, { technician, cost }));
  const addAnnouncement = (title: string, body: string) => quiet(() => mutate("/announcements", { title, body }));
  const markAllRead = (_role: Role) => quiet(() => mutate("/notices/read", {}));
  const requestExtension = () => quiet(() => mutate("/extension", {}));

  const myRoom = session?.room ?? null;
  const rentPaid = rooms.find((r) => r.no === myRoom)?.status === "Lunas";

  const value: Store = {
    ready, session, myRoom, login, logout,
    rooms, rentPaid, payments, payRent, addRoom, sendReminder,
    complaints, addComplaint, setStatus, assign,
    announcements, addAnnouncement,
    notices, markAllRead, requestExtension,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && (
        <div role="alert" className="fixed left-1/2 top-4 z-[90] flex w-[min(92vw,420px)] -translate-x-1/2 items-start gap-3 rounded-2xl border border-red-200 bg-white p-4 text-sm text-rose shadow-xl">
          <span className="flex-1">{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="min-h-11 rounded-xl px-2 font-semibold text-slate-600 hover:text-navy">Tutup</button>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
