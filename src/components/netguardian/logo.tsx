import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} role="img" aria-label="NetGuardian logo">
      <defs>
        <linearGradient id="ng-logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <path
        d="M32 6 10 14v17c0 14 9.500 24 22 28 12.500-4 22-14 22-28V14L32 6Z"
        fill="color-mix(in oklab, var(--primary) 10%, transparent)"
        stroke="url(#ng-logo-gradient)"
        strokeWidth="3.500"
        strokeLinejoin="round"
      />
      <path d="M24 40V24l16 16V24" fill="none" stroke="var(--foreground)" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
