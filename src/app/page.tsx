"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CreditCard, MessageSquareQuote, MousePointerClick, PackageCheck, Search, ShieldCheck, Sparkles, Star,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Category, Listing, Review } from "@/lib/types";
import { ListingCard, ListingGridSkeleton, RatingStars } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Input } from "@/components/ui/input";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.45 },
} as const;

export default function HomePage() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState("");

  const { data: featured, isLoading: featuredLoading } = useQuery<Listing[]>({
    queryKey: ["featured-listings"],
    queryFn: () => api.get<Listing[]>("/api/listings/featured", false),
  });
  const { data: categories, isLoading: catLoading } = useQuery<Category[]>({
    queryKey: ["categories-home"],
    queryFn: () => api.get<Category[]>("/api/categories", false),
  });
  const { data: reviews } = useQuery<Review[]>({
    queryKey: ["recent-reviews"],
    queryFn: () => api.get<Review[]>("/api/reviews/recent", false),
  });

  const submitHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(heroQuery.trim() ? `/listings?search=${encodeURIComponent(heroQuery.trim())}` : "/listings");
  };

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 opacity-25">
          <Image src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&q=80" alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-brand-900/55" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-lime-accent">
              <ShieldCheck className="size-4" /> Verified sellers · Secure payments
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[1.08] text-balance sm:text-5xl lg:text-[56px]">
              Good products deserve a <span className="text-lime-accent">second home</span> in Bangladesh.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Bechedaw.com is the trusted community marketplace for pre-owned phones, furniture, vehicles,
              books and more — every listing moderated, every payment protected.
            </p>

            <form onSubmit={submitHeroSearch} className="mt-8 flex max-w-xl gap-2 rounded-full bg-white p-1.5 shadow-lift" role="search">
              <Search className="ml-3 mt-3 size-5 shrink-0 text-muted-foreground" />
              <Input
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Try “iPhone under 45000 in Dhaka”…"
                aria-label="Search listings"
                className="border-0 shadow-none focus-visible:ring-0 h-11 text-charcoal"
              />
              <Button type="submit" className="shrink-0 rounded-full">Search</Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="lime" size="lg">
                <Link href="/become-seller"><PackageCheck /> Start Selling</Link>
              </Button>
              <Button asChild size="lg" className="bg-white/10 text-white backdrop-blur hover:bg-white/20 border border-white/25">
                <Link href="/listings"><MousePointerClick /> Explore Listings</Link>
              </Button>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              <div><dt className="sr-only">Listings</dt><dd><span className="font-display text-2xl text-lime-accent">{featured?.length ? "8+" : "—"}</span> <span className="text-white/70">featured deals live now</span></dd></div>
              <div><dd><span className="font-display text-2xl text-lime-accent">64</span> <span className="text-white/70">districts served</span></dd></div>
              <div><dd><span className="font-display text-2xl text-lime-accent">100%</span> <span className="text-white/70">Stripe protected</span></dd></div>
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="relative hidden lg:block"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white/20 shadow-lift">
              <Image src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80" alt="Happy customer shopping pre-owned products" width={900} height={640} className="aspect-[4/3] w-full object-cover" priority />
            </div>
            <div className="absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-charcoal shadow-lift">
              <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700"><BadgeCheck className="size-5" /></span>
              <div>
                <p className="text-sm font-semibold leading-tight">Order verified</p>
                <p className="text-xs text-muted-foreground">Payment confirmed via Stripe webhook</p>
              </div>
            </div>
            <div className="absolute -top-4 -right-3 flex items-center gap-2 rounded-full bg-lime-accent px-4 py-2 text-sm font-semibold text-brand-900 shadow-lift">
              <Sparkles className="size-4" /> AI finds it for you
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- Featured listings ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Hand-picked for you</p>
            <h2 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">Featured listings</h2>
          </div>
          <Button asChild variant="outline"><Link href="/listings">View all listings <ArrowRight /></Link></Button>
        </motion.div>

        {featuredLoading ? (
          <ListingGridSkeleton count={4} />
        ) : featured && featured.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.slice(0, 4).map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        ) : (
          <EmptyState title="No featured listings yet" description="Our moderators feature the best approved products. Browse the full marketplace to find great deals today." action={<Button asChild><Link href="/listings">Browse listings</Link></Button>} />
        )}
      </section>

      {/* ---------------- Categories ---------------- */}
      <section className="bg-white/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Browse by need</p>
              <h2 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">Popular categories</h2>
            </div>
            <Button asChild variant="outline"><Link href="/categories">All categories <ArrowRight /></Link></Button>
          </motion.div>

          {catLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(categories ?? []).slice(0, 6).map((c) => (
                <Link key={c._id} href={`/categories/${c._id}`} className="group relative overflow-hidden rounded-2xl shadow-soft">
                  <span className="relative block aspect-[16/8]">
                    <Image src={c.image || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80"} alt={c.name} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-brand-900/45 transition group-hover:bg-brand-900/55" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="block font-display text-2xl">{c.name}</span>
                    <span className="mt-1 block text-sm text-white/80">{c.listingCount ?? 0} live listings</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Simple & safe</p>
          <h2 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">How Bechedaw works</h2>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            { step: "01", title: "Create your account", text: "Register as a buyer instantly, or apply to become a verified seller with your NID document." },
            { step: "02", title: "List or browse products", text: "Sellers list with photos and honest conditions. Buyers search by price, city, condition and category." },
            { step: "03", title: "Pay securely", text: "Checkout through Stripe. Your payment is verified by webhook on our server before the seller ships." },
            { step: "04", title: "Receive & review", text: "Get your product, confirm delivery, and review the seller to keep the community trustworthy." },
          ].map((s) => (
            <motion.div key={s.step} {...fadeUp} className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-soft">
              <p className="font-display text-4xl text-lime-accent" style={{ WebkitTextStroke: "1px #38663a" }}>{s.step}</p>
              <h3 className="mt-3 text-lg font-semibold text-charcoal">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- Why choose ---------------- */}
      <section className="bg-brand-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-accent">Why Bechedaw</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">Built for trust, made for Bangladesh</h2>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { Icon: BadgeCheck, title: "Verified Sellers", text: "Sellers are approved by our team after NID review before they can list anything." },
              { Icon: ShieldCheck, title: "Moderated Listings", text: "Every listing is checked for accuracy and policy compliance before it goes live." },
              { Icon: CreditCard, title: "Secure Payments", text: "Stripe protects every taka — orders confirm only after server-side webhook verification." },
              { Icon: MessageSquareQuote, title: "Community Reviews", text: "Real buyers review delivered orders, so quality sellers earn their reputation." },
              { Icon: Sparkles, title: "AI Shopping Assistant", text: "Ask in plain Banglish or English — the assistant searches only real, live listings." },
            ].map(({ Icon, title, text }) => (
              <motion.div key={title} {...fadeUp} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="grid size-11 place-items-center rounded-xl bg-lime-accent text-brand-900"><Icon className="size-5" /></span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Testimonials ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">From real buyers</p>
          <h2 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">Loved across the community</h2>
        </motion.div>
        {reviews && reviews.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => {
              const reviewer: any = r.reviewerId;
              const seller: any = r.sellerId;
              const listing: any = r.listingId;
              return (
                <motion.figure key={r._id} {...fadeUp} className="flex flex-col rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-soft">
                  <RatingStars value={r.rating} className="size-4.5" />
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/85">“{r.comment}”</blockquote>
                  <figcaption className="mt-4 border-t border-neutral-100 pt-3 text-sm">
                    <span className="font-semibold text-charcoal">{reviewer?.name ?? "Verified buyer"}</span>
                    <span className="block text-xs text-muted-foreground">
                      bought {listing?.title ?? "an item"} from {seller?.businessName ?? seller?.name ?? "a seller"}
                    </span>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Reviews from verified purchases will appear here"
            description="Every review on Bechedaw comes from a delivered, paid order — no fake ratings. Complete your first purchase to join the community."
            action={<Button asChild><Link href="/listings"><Star className="fill-current" /> Shop now</Link></Button>}
          />
        )}
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="relative overflow-hidden rounded-[2rem] bg-brand-700 px-6 py-14 text-center text-white shadow-lift sm:px-12">
          <div className="absolute -right-10 -top-10 size-48 rounded-full bg-lime-accent/20" />
          <div className="absolute -bottom-16 -left-10 size-56 rounded-full bg-white/10" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl">Have something to sell?</h2>
            <p className="mt-3 text-white/80">
              Turn your unused phone, furniture or books into cash. Apply as a seller in minutes —
              our team reviews every application, and approved sellers reach buyers across Bangladesh.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="lime" size="lg"><Link href="/become-seller">Become a Seller <ArrowRight /></Link></Button>
              <Button asChild size="lg" className="bg-white text-brand-800 hover:bg-cream"><Link href="/register">Create free account</Link></Button>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
