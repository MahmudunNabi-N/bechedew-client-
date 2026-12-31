"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { ListingCard, ListingGridSkeleton } from "@/components/shared";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function WishlistPage() {
  const { data, isLoading } = useQuery<Listing[]>({
    queryKey: ["wishlist"],
    queryFn: () => api.get<Listing[]>("/api/users/me/wishlist"),
  });

  return (
    <div>
      <PageHeader title="Wishlist" description="Your saved listings, synced to your account on every device." />
      {isLoading ? (
        <ListingGridSkeleton count={4} />
      ) : data?.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
      ) : (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on any listing to save it here for later. Prices and availability are checked live."
          action={<Button asChild><Link href="/listings">Discover listings</Link></Button>}
        />
      )}
    </div>
  );
}
