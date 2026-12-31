"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function CategoriesPage() {
  const { data: categories, isLoading, error } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => api.get<Category[]>("/api/categories", false),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader title="Categories" description="Explore pre-owned products across Bangladesh — from electronics in Dhaka to furniture in Chattogram. Every category is moderated and every seller is verified." />
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : error ? (
        <EmptyState title="Could not load categories" description={(error as Error).message} />
      ) : !categories?.length ? (
        <EmptyState title="No categories yet" description="Categories will appear here once the marketplace is set up." />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <motion.article
              key={c._id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="group overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft transition hover:shadow-lift"
            >
              <Link href={`/categories/${c._id}`} className="relative block aspect-[16/9] overflow-hidden" aria-label={`${c.name} listings`}>
                <Image src={c.image || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80"} alt={c.name} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </Link>
              <div className="p-5">
                <h2 className="font-display text-2xl text-charcoal">{c.name}</h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{c.description || "Quality pre-owned items with verified sellers."}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-charcoal/80">{c.listingCount ?? 0} live listings</span>
                  <Button asChild size="sm" variant="ghost" className="text-brand-700">
                    <Link href={`/categories/${c._id}`}>Browse <ArrowRight /></Link>
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
