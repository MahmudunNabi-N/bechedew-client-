import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="Bechedaw.com home">
      <span className="grid size-10 place-items-center rounded-xl bg-brand-700 shadow-soft transition group-hover:bg-brand-800">
        <svg viewBox="0 0 24 24" className="size-6 text-lime-accent" fill="currentColor" aria-hidden="true">
          <path d="M17.9 3.5h-3.1l-2.2 5.1-2.6-5.1H6.6l4 7.2-4.3 9.8h3.2l2.4-5.5 2.8 5.5h3.5l-4.2-7.6 3.9-9.4z" />
        </svg>
      </span>
      <span className={cn("leading-none", dark ? "text-white" : "text-charcoal")}>
        <span className="block font-display text-[22px] tracking-tight">
          beche<span className="text-brand-600">daw</span><span className="text-lime-accent">.com</span>
        </span>
        <span className={cn("mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em]", dark ? "text-white/60" : "text-muted-foreground")}>
          Trusted pre-owned marketplace
        </span>
      </span>
    </Link>
  );
}

export function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}
