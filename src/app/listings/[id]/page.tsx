"use client";

import { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Eye, Heart, MapPin, MessageCircle, PackageCheck, ShieldCheck, ShoppingCart, Tag } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { CONDITION_LABEL, ListingCard, RatingStars, categoryName, conditionTone, sellerName } from "@/components/shared";
import { useAuth } from "@/components/providers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/misc";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const [activeImage, setActiveImage] = useState(0);

  const { data, isLoading, error } = useQuery<{ listing: Listing; related: Listing[] }>({
    queryKey: ["listing", id],
    queryFn: () => api.get(`/api/listings/${id}`, false),
  });

  const listing = data?.listing;
  const seller: any = listing?.sellerId;
  const isOwner = Boolean(user && seller && String(seller._id ?? seller) === String(user._id));
  const wished = Boolean(user && listing && (user.wishlist ?? []).some((w: any) => (typeof w === "object" ? w._id : w) === String(listing._id)));

  const wishlistMutation = useMutation({
    mutationFn: async () => (wished ? api.delete(`/api/users/me/wishlist/${id}`) : api.post("/api/users/me/wishlist", { listingId: id })),
    onSuccess: () => {
      toast.success(wished ? "Removed from wishlist" : "Added to wishlist");
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not update wishlist"),
  });

  const buyNow = () => {
    if (!isAuthenticated) {
      toast.info("Please login to complete your purchase");
      router.push(`/login?redirect=/checkout?listingId=${id}`);
      return;
    }
    router.push(`/checkout?listingId=${id}`);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" /><Skeleton className="h-6 w-32" /><Skeleton className="h-24 w-full" /><Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Listing not found" description="This listing may have been removed, sold, or is still under moderation." action={<Button asChild><Link href="/listings">Browse listings</Link></Button>} />
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : ["https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80"];
  const sold = listing.status === "sold";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/listings" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft className="size-4" /> Back to listings</Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-100 shadow-soft">
            <Image src={images[activeImage]} alt={listing.title} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            <span className="absolute left-4 top-4 flex gap-1.5">
              <Badge tone={conditionTone(listing.condition)}>{CONDITION_LABEL[listing.condition]}</Badge>
              {listing.isFeatured && <Badge tone="lime">Featured</Badge>}
              {sold && <Badge tone="red">Sold</Badge>}
            </span>
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`relative size-20 overflow-hidden rounded-xl border-2 transition ${i === activeImage ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100"}`} aria-label={`View image ${i + 1}`}>
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="font-display text-4xl text-brand-800">{formatBDT(listing.price)}</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-charcoal">{listing.title}</h1>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" /> {listing.location}</span>
            <span className="inline-flex items-center gap-1.5"><Tag className="size-4" /> {categoryName(listing)}</span>
            <span className="inline-flex items-center gap-1.5"><Eye className="size-4" /> {listing.views ?? 0} views</span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" /> Listed {formatDate(listing.createdAt)}</span>
          </div>

          <div className="mt-6 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-soft">
            <h2 className="font-semibold text-charcoal">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal/85">{listing.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4 text-sm">
              <div><dt className="text-muted-foreground">Condition</dt><dd className="mt-0.5 font-medium">{CONDITION_LABEL[listing.condition]}</dd></div>
              <div><dt className="text-muted-foreground">Category</dt><dd className="mt-0.5 font-medium">{categoryName(listing)}</dd></div>
              <div><dt className="text-muted-foreground">Location</dt><dd className="mt-0.5 font-medium">{listing.location}</dd></div>
              <div><dt className="text-muted-foreground">Status</dt><dd className="mt-0.5 font-medium capitalize">{listing.status}</dd></div>
            </dl>
          </div>

          {/* Seller card */}
          <Card className="mt-5 p-5">
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                <AvatarImage src={seller?.profileImage ?? ""} alt={seller?.name ?? "Seller"} />
                <AvatarFallback className="bg-brand-700 font-bold text-white">{(seller?.name ?? "S").slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold text-charcoal">{sellerName(listing).name} <ShieldCheck className="size-4 text-brand-600" /></p>
                <p className="text-sm text-muted-foreground">{seller?.businessName ?? "Community seller"} · Member since {formatDate(seller?.createdAt)}</p>
                <SellerRating sellerId={seller?._id ?? seller} />
              </div>
              {seller?._id && <Button asChild variant="outline" size="sm"><Link href={`/listings?sellerId=${seller._id}`}>View items</Link></Button>}
            </div>
          </Card>

          {/* Actions */}
          {!isOwner ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" className="flex-1 min-w-44" disabled={sold} onClick={buyNow}>
                <ShoppingCart /> {sold ? "Sold Out" : "Buy Now"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  if (!isAuthenticated) { toast.info("Login to save favourites"); router.push("/login"); return; }
                  wishlistMutation.mutate();
                }}
                aria-pressed={wished}
              >
                <Heart className={wished ? "fill-red-600 text-red-600" : ""} /> {wished ? "Saved" : "Wishlist"}
              </Button>
              <Button size="lg" variant="secondary" onClick={() => toast.info("Use the AI assistant (bottom-right) to ask about this product.")}>
                <MessageCircle /> Ask AI
              </Button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-brand-50 px-5 py-4 text-sm text-brand-900">
              This is your listing. <Link className="font-semibold underline" href="/dashboard/seller/listings">Manage it in your seller dashboard</Link>.
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <PackageCheck className="mt-0.5 size-4 shrink-0 text-brand-600" />
            Pay securely via Stripe Checkout. Your order is confirmed only after Stripe webhook verification on our server.
          </p>
        </div>
      </div>

      {/* Related */}
      {data.related?.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-charcoal sm:text-3xl">You may also like</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.related.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function SellerRating({ sellerId }: { sellerId?: string }) {
  const { data } = useQuery<{ results: any[]; total: number }>({
    queryKey: ["seller-reviews", sellerId],
    queryFn: () => api.get(`/api/reviews/seller/${sellerId}?limit=50`, false),
    enabled: Boolean(sellerId),
  });
  if (!data || data.total === 0) return <p className="mt-1 text-xs text-muted-foreground">New seller — no reviews yet</p>;
  const avg = data.results.reduce((s: number, r: any) => s + r.rating, 0) / data.results.length;
  return (
    <p className="mt-1 flex items-center gap-2 text-sm">
      <RatingStars value={avg} className="size-3.5" />
      <span className="font-medium text-charcoal">{avg.toFixed(1)}</span>
      <span className="text-xs text-muted-foreground">({data.total} review{data.total !== 1 ? "s" : ""})</span>
    </p>
  );
}
