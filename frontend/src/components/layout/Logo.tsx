import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8", className)} aria-hidden>
      <defs>
        <linearGradient id="bap-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b6cff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0d1022" />
      <path d="M24 20 L12 32 L24 44" fill="none" stroke="url(#bap-g)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 20 L52 32 L40 44" fill="none" stroke="url(#bap-g)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="4" fill="#a3e635" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-[17px] font-bold leading-none tracking-tight">
        Be A <span className="text-gradient">Programmer</span>
      </span>
    </span>
  );
}
