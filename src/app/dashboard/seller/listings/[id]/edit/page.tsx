"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { ListingForm } from "@/components/listing-form";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error } = useQuery<any>({
    queryKey: ["listing-edit", id],
    queryFn: () => api.get(`/api/listings/${id}`),
  });

  if (isLoading) return <Skeleton className="h-96" />;
  const listing: Listing | undefined = data?.listing;
  if (error || !listing) {
    return <EmptyState title="Listing not found" description="It may have been removed or you don't have access." action={<Button asChild variant="outline"><Link href="/dashboard/seller/listings">Back to listings</Link></Button>} />;
  }

  return (
    <div>
      <PageHeader title="Edit listing" description="Changes re-enter moderation so buyers always see accurate information." />
      <ListingForm listing={listing} />
    </div>
  );
}
