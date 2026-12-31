"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { Logo, XLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  const [email, setEmail] = useState("");
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories-footer"],
    queryFn: () => api.get<Category[]>("/api/categories", false),
  });

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Thanks for subscribing — welcome to the Bechedaw community.");
    setEmail("");
  };

  return (
    <footer className="bg-brand-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Bangladesh&apos;s trusted community marketplace for pre-owned products. Verified sellers,
              moderated listings and secure SSLCommerz payments — from Dhaka to every district.
            </p>
            <div className="mt-5 space-y-2 text-sm text-white/80">
              <p className="flex items-center gap-2"><MapPin className="size-4 text-lime-accent" /> House 12, Road 5, Dhanmondi, Dhaka 1205</p>
              <p className="flex items-center gap-2"><Phone className="size-4 text-lime-accent" /> +880 1700-000000</p>
              <p className="flex items-center gap-2"><Mail className="size-4 text-lime-accent" /> support@bechedaw.com</p>
            </div>
            <div className="mt-5 flex gap-2">
              {[
                { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
                { label: "X", href: "https://x.com", Icon: null },
                { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
                { label: "LinkedIn", href: "https://linkedin.com", Icon: Linkedin },
              ].map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`Bechedaw on ${label}`} className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-lime-accent hover:text-brand-900">
                  {Icon ? <Icon className="size-4.5" /> : <XLogo className="size-4" />}
                </a>
              ))}
            </div>
          </div>

          <nav className="lg:col-span-2" aria-label="Quick navigation">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-lime-accent">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link className="hover:text-white" href="/">Home</Link></li>
              <li><Link className="hover:text-white" href="/listings">Browse Listings</Link></li>
              <li><Link className="hover:text-white" href="/categories">Categories</Link></li>
              <li><Link className="hover:text-white" href="/about">About Us</Link></li>
              <li><Link className="hover:text-white" href="/contact">Contact</Link></li>
              <li><Link className="hover:text-white" href="/become-seller">Become a Seller</Link></li>
            </ul>
          </nav>

          <nav className="lg:col-span-3" aria-label="Categories">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-lime-accent">Popular Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {(categories ?? []).slice(0, 6).map((c) => (
                <li key={c._id}><Link className="hover:text-white" href={`/categories/${c._id}`}>{c.name}</Link></li>
              ))}
              {!categories?.length && <li className="text-white/50">Loading categories…</li>}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-lime-accent">Stay in the loop</h3>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Fresh deals and new arrivals in your inbox, every week. No spam.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email for newsletter"
                className="h-11 border-white/20 bg-white/10 text-white placeholder:text-white/40 focus:border-lime-accent focus:ring-lime-accent"
              />
              <Button type="submit" variant="lime" className="shrink-0" aria-label="Subscribe">
                <Send /> <span className="hidden sm:inline">Join</span>
              </Button>
            </form>
            <div className="mt-5 flex gap-4 text-sm text-white/70">
              <Link href="/about" className="hover:text-white">About</Link>
              <Link href="/contact" className="hover:text-white">Contact</Link>
              <Link href="/about#terms" className="hover:text-white">Terms</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Bechedaw.com — Buy and sell pre-owned with confidence.</p>
          <p>Made in Bangladesh · Secure payments by SSLCommerz</p>
        </div>
      </div>
    </footer>
  );
}
