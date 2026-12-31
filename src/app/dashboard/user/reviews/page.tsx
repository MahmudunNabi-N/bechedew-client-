"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { RatingStars } from "@/components/shared";
import { Card, EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function MyReviewsPage() {
  const { data, isLoading } = useQuery<Review[]>({
    queryKey: ["my-reviews"],
    queryFn: () => api.get<Review[]>("/api/reviews/mine"),
  });

  return (
    <div>
      <PageHeader title="My Reviews" description="Reviews you've submitted for delivered orders." />
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : data?.length ? (
        <div className="space-y-4">
          {data.map((r) => {
            const listing: any = r.listingId;
            const seller: any = r.sellerId;
            return (
              <Card key={r._id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-charcoal">{listing?.title ?? "Purchase"}</p>
                    <p className="text-sm text-muted-foreground">Seller: {seller?.businessName ?? seller?.name ?? "—"} · {formatDate(r.createdAt)}</p>
                  </div>
                  <RatingStars value={r.rating} />
                </div>
                {r.comment && <p className="mt-3 text-sm leading-relaxed text-charcoal/85">“{r.comment}”</p>}
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No reviews yet" description="After an order is delivered, you can review the seller from My Orders. Your reviews help the whole community." action={<Button asChild><Link href="/dashboard/user/orders">Go to my orders</Link></Button>} />
      )}
    </div>
  );
}
