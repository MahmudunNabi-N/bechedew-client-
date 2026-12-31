"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Heart, MapPin, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { Badge } from "@/components/ui/misc";
import { useAuth } from "@/components/providers";

export const CONDITION_LABEL: Record<string, string> = {
  new: "Brand New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export function conditionTone(condition: string): "green" | "lime" | "amber" | "blue" {
  if (condition === "new") return "green";
  if (condition === "like-new") return "lime";
  if (condition === "refurbished") return "blue";
  return "amber";
}

export function categoryName(listing: Listing): string {
  return typeof listing.categoryId === "object" && listing.categoryId ? listing.categoryId.name : "General";
}

export function sellerName(listing: Listing): { name: string; id: string } {
  const s: any = listing.sellerId;
  return { name: s?.name ?? "Verified Seller", id: typeof s === "object" ? s?._id ?? "" : String(s ?? "") };
}

export function ListingCard({ listing }: { listing: Listing }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const [fav, setFav] = useState<boolean | undefined>(undefined);

  const wished = fav ?? (isAuthenticated && user ? (user.wishlist ?? []).some((w: any) => (typeof w === "object" ? w._id : w) === String(listing._id)) : false);
  const image = listing.images?.[0] ?? "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&q=80";
  const seller = sellerName(listing);

  const toggle = useMutation({
    mutationFn: async () => {
      if (wished) return api.delete(`/api/users/me/wishlist/${listing._id}`);
      return api.post("/api/users/me/wishlist", { listingId: listing._id });
    },
    onMutate: () => setFav(!wished),
    onSuccess: () => {
      toast.success(wished ? "Removed from wishlist" : "Added to wishlist");
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (e: any) => {
      setFav(wished);
      toast.error(e?.message ?? "Could not update wishlist");
    },
  });

  const onHeart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Login to save favourites");
      router.push("/login");
      return;
    }
    toggle.mutate();
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/listings/${listing._id}`} className="relative block aspect-[4/3] overflow-hidden bg-neutral-100" aria-label={listing.title}>
        <Image src={image} alt={listing.title} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone={conditionTone(listing.condition)}>{CONDITION_LABEL[listing.condition] ?? listing.condition}</Badge>
          {listing.isFeatured && <Badge tone="lime">Featured</Badge>}
          {listing.status === "sold" && <Badge tone="red">Sold</Badge>}
        </span>
        <button
          onClick={onHeart}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 shadow-soft transition hover:scale-105"
        >
          <Heart className={wished ? "size-4.5 fill-red-600 text-red-600" : "size-4.5 text-charcoal"} />
        </button>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-2xl text-brand-800">{formatBDT(listing.price)}</p>
          <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground"><Eye className="size-3.5" /> {listing.views ?? 0}</span>
        </div>
        <Link href={`/listings/${listing._id}`} className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-charcoal hover:text-brand-800">
          {listing.title}
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{listing.description}</p>
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {listing.location}</span>
            <span className="rounded-full bg-cream px-2 py-0.5 font-medium text-charcoal/80">{categoryName(listing)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
            <span className="inline-flex items-center gap-1.5 truncate text-xs font-medium text-charcoal/80">
              <ShieldCheck className="size-4 shrink-0 text-brand-600" /> {seller.name}
            </span>
            <Link href={`/listings/${listing._id}`} className="text-sm font-semibold text-brand-700 hover:underline">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ListingGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
          <div className="aspect-[4/3] animate-pulse bg-neutral-200/70" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-24 animate-pulse rounded bg-neutral-200/70" />
            <div className="h-4 w-full animate-pulse rounded bg-neutral-200/70" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200/70" />
            <div className="h-9 w-full animate-pulse rounded-full bg-neutral-200/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RatingStars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`${className} ${s <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`} />
      ))}
    </span>
  );
}
