"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Paginated, Review } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { RatingStars } from "@/components/shared";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, PageHeader, Skeleton } from "@/components/ui/misc";

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Review | null>(null);

  const { data, isLoading } = useQuery<Paginated<Review>>({
    queryKey: ["admin-reviews", page],
    queryFn: () => api.get<Paginated<Review>>(`/api/reviews/admin/all?page=${page}&limit=15`),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/api/reviews/${id}`),
    onSuccess: () => {
      toast.success("Review removed");
      setTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not remove review"),
  });

  return (
    <div>
      <PageHeader title="Manage reviews" description="Remove abusive or fraudulent reviews. All reviews come from delivered orders." />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.results.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No reviews submitted yet.</Card>
      ) : (
        <>
          <div className="space-y-4">
            {data.results.map((r) => {
              const reviewer: any = r.reviewerId;
              const seller: any = r.sellerId;
              const listing: any = r.listingId;
              return (
                <Card key={r._id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-11"><AvatarImage src={reviewer?.profileImage ?? ""} alt="" /><AvatarFallback className="bg-brand-700 text-sm font-bold text-white">{(reviewer?.name ?? "?").slice(0, 1)}</AvatarFallback></Avatar>
                      <div>
                        <p className="font-semibold text-charcoal">{reviewer?.name ?? "Buyer"}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(r.createdAt)} · for {seller?.businessName ?? seller?.name ?? "seller"} · {listing?.title ?? ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <RatingStars value={r.rating} />
                      <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setTarget(r)} aria-label="Remove review"><Trash2 /></Button>
                    </div>
                  </div>
                  {r.comment && <p className="mt-3 text-sm leading-relaxed text-charcoal/85">“{r.comment}”</p>}
                </Card>
              );
            })}
          </div>
          {data.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        onOpenChange={(v) => !v && setTarget(null)}
        title="Remove this review?"
        description="Abusive or fraudulent reviews are permanently removed from the platform."
        confirmLabel="Remove review"
        busy={del.isPending}
        onConfirm={() => target && del.mutate(target._id)}
      />
    </div>
  );
}
