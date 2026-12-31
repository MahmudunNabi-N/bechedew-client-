"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Search, Star, StarOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Listing, Paginated } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { listingStatusTone } from "@/components/dashboard-shared";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge, Card, PageHeader, Skeleton } from "@/components/ui/misc";

export default function AdminListingsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [removeTarget, setRemoveTarget] = useState<Listing | null>(null);

  const qs = new URLSearchParams({ page: String(page), limit: "15" });
  if (status) qs.set("status", status);
  if (search) qs.set("search", search);

  const { data, isLoading } = useQuery<Paginated<Listing>>({
    queryKey: ["admin-listings", qs.toString()],
    queryFn: () => api.get(`/api/listings/admin?${qs}`),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-listings"] });

  const moderate = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) => api.patch(`/api/listings/${id}/moderate`, body),
    onSuccess: () => { toast.success("Listing updated"); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update listing"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/api/listings/${id}`),
    onSuccess: () => { toast.success("Listing removed"); setRemoveTarget(null); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not remove listing"),
  });

  return (
    <div>
      <PageHeader title="Manage listings" description="Moderate submissions, feature the best products and remove inappropriate listings." />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search title…" className="pl-10" aria-label="Search listings" />
        </div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-full sm:w-48" aria-label="Filter by status">
          <option value="pending">Pending review</option>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !data?.results.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No listings in this view.</Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead><tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground"><th className="px-5 py-3.5 font-semibold">Listing</th><th className="px-5 py-3.5 font-semibold">Seller</th><th className="px-5 py-3.5 font-semibold">Price</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 font-semibold">Views</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
                <tbody>
                  {data.results.map((l) => {
                    const seller: any = l.sellerId;
                    return (
                      <tr key={l._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">{l.images?.[0] && <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" />}</span>
                            <span className="min-w-0"><span className="block max-w-56 truncate font-medium">{l.title}</span><span className="block text-xs text-muted-foreground">{l.location} · {formatDate(l.createdAt)}</span>{l.isFeatured && <Badge tone="lime" className="mt-1">featured</Badge>}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-charcoal/85">{seller?.businessName ?? seller?.name ?? "—"}</td>
                        <td className="px-5 py-3.5 font-semibold">{formatBDT(l.price)}</td>
                        <td className="px-5 py-3.5"><Badge tone={listingStatusTone(l.status)}>{l.status}</Badge></td>
                        <td className="px-5 py-3.5 text-muted-foreground">{l.views ?? 0}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Button size="sm" variant="outline" asChild><Link href={`/listings/${l._id}`}><Eye /></Link></Button>
                            {l.status === "pending" && (
                              <>
                                <Button size="sm" onClick={() => moderate.mutate({ id: l._id, body: { status: "approved" } })} disabled={moderate.isPending}>Approve</Button>
                                <Button size="sm" variant="outline" className="text-red-700 hover:bg-red-50" onClick={() => moderate.mutate({ id: l._id, body: { status: "rejected" } })} disabled={moderate.isPending}>Reject</Button>
                              </>
                            )}
                            {(l.status === "active" || l.status === "approved") && (
                              <Button size="sm" variant={l.isFeatured ? "secondary" : "outline"} onClick={() => moderate.mutate({ id: l._id, body: { isFeatured: !l.isFeatured } })} disabled={moderate.isPending}>
                                {l.isFeatured ? <><StarOff /> Unfeature</> : <><Star /> Feature</>}
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setRemoveTarget(l)} aria-label="Remove listing"><Trash2 /></Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
        open={Boolean(removeTarget)}
        onOpenChange={(v) => !v && setRemoveTarget(null)}
        title="Remove this listing?"
        description="Inappropriate listings are removed from the public marketplace. Historical orders keep their records."
        confirmLabel="Remove listing"
        busy={remove.isPending}
        onConfirm={() => removeTarget && remove.mutate(removeTarget._id)}
      />
    </div>
  );
}
