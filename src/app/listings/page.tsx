"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import type { Category, Listing, Paginated } from "@/lib/types";
import { ListingCard, ListingGridSkeleton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/misc";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

function BrowseListings() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") ?? "");
  const [condition, setCondition] = useState(searchParams.get("condition") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const [page, setPage] = useState(Number(searchParams.get("page") ?? 1) || 1);

  // Debounce text inputs slightly
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [debouncedLocation, setDebouncedLocation] = useState(location);
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedLocation(location); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [location]);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => api.get<Category[]>("/api/categories", false),
  });

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", "12");
    if (debouncedSearch) p.set("search", debouncedSearch);
    if (categoryId) p.set("categoryId", categoryId);
    if (condition) p.set("condition", condition);
    if (debouncedLocation) p.set("location", debouncedLocation);
    if (minPrice) p.set("minPrice", minPrice);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (sort) p.set("sort", sort);
    return p.toString();
  }, [page, debouncedSearch, categoryId, condition, debouncedLocation, minPrice, maxPrice, sort]);

  const { data, isLoading, isFetching, error } = useQuery<Paginated<Listing>>({
    queryKey: ["listings", queryString],
    queryFn: () => api.get<Paginated<Listing>>(`/api/listings?${queryString}`, false),
    placeholderData: (prev) => prev,
  });

  const resetPage = () => setPage(1);

  const resetFilters = () => {
    setSearch(""); setCategoryId(""); setCondition(""); setLocation(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setPage(1);
    router.push("/listings");
  };

  const totalPages = data?.totalPages ?? 1;
  const pageNumbers = useMemo(() => {
    const arr: number[] = [];
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    for (let i = start; i <= Math.min(totalPages, start + 4); i++) if (i >= 1) arr.push(i);
    return arr;
  }, [page, totalPages]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-charcoal sm:text-4xl">Browse listings</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Search, filter and sort real pre-owned products across Bangladesh — powered by live marketplace data.
        </p>
      </div>

      {/* Filters */}
      <section className="mb-8 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-soft" aria-label="Filters">
        <div className="mb-4 flex items-center justify-between">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal"><SlidersHorizontal className="size-4 text-brand-700" /> Filters</p>
          <button onClick={resetFilters} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"><RotateCcw className="size-3.5" /> Reset all</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or description…" aria-label="Search" />
          <Select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); resetPage(); }} aria-label="Category">
            <option value="">All categories</option>
            {(categories ?? []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Select>
          <Select value={condition} onChange={(e) => { setCondition(e.target.value); resetPage(); }} aria-label="Condition">
            <option value="">All conditions</option>
            <option value="new">Brand New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </Select>
          <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Dhaka)" aria-label="Location" />
          <Input value={minPrice} onChange={(e) => { setMinPrice(e.target.value); resetPage(); }} type="number" min="0" placeholder="Min price (৳)" aria-label="Minimum price" />
          <Input value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); resetPage(); }} type="number" min="0" placeholder="Max price (৳)" aria-label="Maximum price" />
          <Select value={sort} onChange={(e) => { setSort(e.target.value); resetPage(); }} aria-label="Sort by">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
          <div className="flex items-center text-sm text-muted-foreground" aria-live="polite">
            {isFetching ? "Updating results…" : data ? `${data.total} result${data.total !== 1 ? "s" : ""} found` : ""}
          </div>
        </div>
      </section>

      {error ? (
        <EmptyState title="Could not load listings" description={(error as Error).message} action={<Button onClick={resetFilters} variant="outline">Clear filters</Button>} />
      ) : isLoading ? (
        <ListingGridSkeleton count={12} />
      ) : data && data.results.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.results.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Previous page"><ChevronLeft /></Button>
              {pageNumbers.map((n) => (
                <Button key={n} variant={n === page ? "default" : "outline"} size="icon" onClick={() => setPage(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>{n}</Button>
              ))}
              <Button variant="outline" size="icon" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} aria-label="Next page"><ChevronRight /></Button>
              <span className="ml-2 text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="No listings match your filters" description="Try a different search term, widen the price range, or clear filters to see everything on the marketplace." action={<Button onClick={resetFilters} variant="outline">Clear all filters</Button>} />
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><ListingGridSkeleton count={8} /></div>}>
      <BrowseListings />
    </Suspense>
  );
}
