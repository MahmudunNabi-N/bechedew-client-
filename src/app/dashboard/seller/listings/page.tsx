"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, PencilLine, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Listing, Paginated } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { listingStatusTone } from "@/components/dashboard-shared";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge, PageHeader, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";

function SellerListings() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<Listing | null>(null);

  const qs = new URLSearchParams({ page: String(page), limit: "12" });
  if (status) qs.set("status", status);
  if (search) qs.set("search", search);

  const { data, isLoading } = useQuery<Paginated<Listing>>({
    queryKey: ["my-listings", qs.toString()],
    queryFn: () => api.get<Paginated<Listing>>(`/api/listings/mine?${qs}`),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/api/listings/${id}`),
    onSuccess: () => {
      toast.success("Listing removed");
      setToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["seller-analytics"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not delete listing"),
  });

  return (
    <div>
      <PageHeader
        title="My listings"
        description="Manage products, track views and keep listings accurate. Edits go through moderation again."
        action={<Button asChild><Link href="/dashboard/seller/listings/create"><Plus /> Create listing</Link></Button>}
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search your listings…" className="w-full sm:w-64" aria-label="Search my listings" />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-full sm:w-48" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.results.length ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-6 py-14 text-center">
          <p className="font-display text-xl text-charcoal">No listings yet</p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">Create your first listing — it will be reviewed by our moderators and then go live for buyers across Bangladesh.</p>
          <Button asChild className="mt-5"><Link href="/dashboard/seller/listings/create"><Plus /> Create your first listing</Link></Button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3.5 font-semibold">Listing</th>
                    <th className="px-5 py-3.5 font-semibold">Price</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Views</th>
                    <th className="px-5 py-3.5 font-semibold">Created</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((l) => (
                    <tr key={l._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                            {l.images?.[0] && <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block max-w-64 truncate font-medium text-charcoal">{l.title}</span>
                            <span className="block text-xs text-muted-foreground">{l.condition} · {l.location}</span>
                            {l.rejectionReason && l.status === "rejected" && <span className="block max-w-64 truncate text-xs text-red-700">{l.rejectionReason}</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-semibold">{formatBDT(l.price)}</td>
                      <td className="px-5 py-3.5"><Badge tone={listingStatusTone(l.status)}>{l.status}</Badge>{l.isFeatured && <Badge tone="lime" className="ml-1">featured</Badge>}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{l.views ?? 0}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{formatDate(l.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => router.push(`/listings/${l._id}`)} aria-label={`View ${l.title}`}><Eye /></Button>
                          <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/seller/listings/${l._id}/edit`)} aria-label={`Edit ${l.title}`}><PencilLine /></Button>
                          <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setToDelete(l)} aria-label={`Delete ${l.title}`}><Trash2 /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        title="Delete this listing?"
        description={`“${toDelete?.title}” will be removed from the marketplace. Orders already placed keep their records for history.`}
        confirmLabel="Delete listing"
        busy={del.isPending}
        onConfirm={() => toDelete && del.mutate(toDelete._id)}
      />
    </div>
  );
}

export default function SellerListingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <SellerListings />
    </Suspense>
  );
}
