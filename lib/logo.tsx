// Ya!Kosan logo B: house outline holding a key. Decorative by default; the wordmark carries the name.
export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <rect width="96" height="96" rx="24" fill="#F2593B" />
      <path d="M22 46 L48 22 L74 46 V76 H22 Z" fill="none" stroke="#15192B" strokeWidth={6} strokeLinejoin="round" />
      <circle cx="48" cy="50" r="6" fill="#15192B" />
      <path d="M48 56 V68 M48 62 H54 M48 68 H53" fill="none" stroke="#15192B" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
}
