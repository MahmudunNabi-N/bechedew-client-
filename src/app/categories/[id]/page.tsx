"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import type { Category, Listing, Paginated } from "@/lib/types";
import { ListingCard, ListingGridSkeleton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { Select } from "@/components/ui/input";

function CategoryListings({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get("page") ?? 1) || 1);
  const [sort, setSort] = useState("newest");

  const { data: category } = useQuery<Category>({
    queryKey: ["category", id],
    queryFn: () => api.get<Category>(`/api/categories/${id}`, false),
  });

  const { data, isLoading } = useQuery<Paginated<Listing>>({
    queryKey: ["category-listings", id, page, sort],
    queryFn: () => api.get<Paginated<Listing>>(`/api/listings?categoryId=${id}&page=${page}&limit=12&sort=${sort}`, false),
  });

  return (
    <div>
      {category && (
        <div className="relative mb-10 overflow-hidden rounded-[2rem] shadow-soft">
          <span className="relative block aspect-[21/7] min-h-44">
            <Image src={category.image || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80"} alt={category.name} fill priority sizes="100vw" className="object-cover" />
            <span className="absolute inset-0 bg-brand-900/55" />
          </span>
          <div className="absolute inset-0 flex flex-col justify-center px-6 text-white sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-accent">Category</p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl">{category.name}</h1>
            {category.description && <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">{category.description}</p>}
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{data ? `${data.total} listing${data.total !== 1 ? "s" : ""} available` : ""}</p>
        <Select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="w-52" aria-label="Sort listings">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </Select>
      </div>

      {isLoading ? (
        <ListingGridSkeleton count={8} />
      ) : data && data.results.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.results.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
          {data.totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft /></Button>
              {Array.from({ length: data.totalPages }).map((_, i) => (
                <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="icon" onClick={() => setPage(i + 1)} aria-label={`Page ${i + 1}`}>{i + 1}</Button>
              ))}
              <Button variant="outline" size="icon" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight /></Button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="No listings in this category yet" description="Verified sellers add products here regularly. Check back soon or browse other categories." action={<Button asChild><Link href="/listings">Browse all listings</Link></Button>} />
      )}
    </div>
  );
}

export default function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/categories" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"><ChevronLeft className="size-4" /> All categories</Link>
      <Suspense fallback={<ListingGridSkeleton count={8} />}>
        <CategoryListings id={id} />
      </Suspense>
    </div>
  );
}
