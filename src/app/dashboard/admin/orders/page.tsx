"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { OrderStatusBadges } from "@/components/dashboard-shared";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, PageHeader, Skeleton } from "@/components/ui/misc";

function AdminOrders() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState(params.get("paymentStatus") ?? "");
  const [search, setSearch] = useState("");
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);

  const qs = new URLSearchParams({ page: String(page), limit: "15" });
  if (status) qs.set("status", status);
  if (paymentStatus) qs.set("paymentStatus", paymentStatus);
  if (search) qs.set("search", search);

  const { data, isLoading } = useQuery<Paginated<Order>>({
    queryKey: ["admin-orders", qs.toString()],
    queryFn: () => api.get(`/api/orders?${qs}`),
  });

  const refund = useMutation({
    mutationFn: (id: string) => api.post(`/api/orders/${id}/refund`),
    onSuccess: () => {
      toast.success("Refund recorded");
      setRefundTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not process refund"),
  });

  return (
    <div>
      <PageHeader title="Manage orders" description="Search across all marketplace orders, filter by status and handle refund requests safely." />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by order ID…" className="pl-10" aria-label="Search orders" />
        </div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-full sm:w-44" aria-label="Order status">
          <option value="">All order statuses</option>
          <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option>
        </Select>
        <Select value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }} className="w-full sm:w-44" aria-label="Payment status">
          <option value="">All payment statuses</option>
          <option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data?.results.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No orders match these filters.</Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead><tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground"><th className="px-5 py-3.5 font-semibold">Order</th><th className="px-5 py-3.5 font-semibold">Buyer → Seller</th><th className="px-5 py-3.5 font-semibold">Amount</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 font-semibold">Date</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
                <tbody>
                  {data.results.map((o) => {
                    const buyer: any = o.buyerId; const seller: any = o.sellerId;
                    return (
                      <tr key={o._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                        <td className="px-5 py-3.5"><span className="font-mono text-xs font-semibold">#{String(o._id).slice(-8).toUpperCase()}</span><span className="block max-w-44 truncate text-xs text-muted-foreground">{(o.listingId as any)?.title}</span></td>
                        <td className="px-5 py-3.5 text-charcoal/85">{buyer?.name} → {seller?.businessName ?? seller?.name}</td>
                        <td className="px-5 py-3.5 font-semibold">{formatBDT(o.amount)}</td>
                        <td className="px-5 py-3.5"><OrderStatusBadges order={o} /></td>
                        <td className="px-5 py-3.5 text-muted-foreground">{formatDate(o.createdAt)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-1.5">
                            <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/admin/orders/${o._id}`)}><Eye /> View</Button>
                            {o.paymentStatus === "paid" && (
                              <Button size="sm" variant="outline" className="text-red-700 hover:bg-red-50" onClick={() => setRefundTarget(o)}><RotateCcw /> Refund</Button>
                            )}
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
        open={Boolean(refundTarget)}
        onOpenChange={(v) => !v && setRefundTarget(null)}
        title="Record a refund?"
        description={`Order #${String(refundTarget?._id ?? "").slice(-8).toUpperCase()} (${refundTarget ? formatBDT(refundTarget.amount) : ""}) will be marked refunded and both parties notified. A Stripe refund is created automatically when a PaymentIntent is on file.`}
        confirmLabel="Record refund"
        busy={refund.isPending}
        onConfirm={() => refundTarget && refund.mutate(refundTarget._id)}
      />
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <AdminOrders />
    </Suspense>
  );
}
