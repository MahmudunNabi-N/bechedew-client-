import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700"><Compass className="size-8" /></span>
      <p className="mt-6 font-display text-6xl text-brand-800">404</p>
      <h1 className="mt-2 font-display text-2xl text-charcoal">This page went missing</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist or may have moved. Let&apos;s get you back to the marketplace.</p>
      <div className="mt-7 flex gap-3">
        <Button asChild><Link href="/">Go home</Link></Button>
        <Button asChild variant="outline"><Link href="/listings">Browse listings</Link></Button>
      </div>
    </div>
  );
}
