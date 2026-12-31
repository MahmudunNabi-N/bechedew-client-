"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Eye, Package, Star, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useState } from "react";
import { Textarea } from "@/components/ui/input";
import { RatingStars } from "@/components/shared";

export function StatCard({ title, value, subtitle, icon }: { title: string; value: string; subtitle?: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1.5 font-display text-3xl text-charcoal">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {icon && <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">{icon}</span>}
      </div>
    </div>
  );
}

export function orderStatusTone(status: string): "green" | "lime" | "amber" | "red" | "neutral" | "blue" {
  switch (status) {
    case "delivered": return "green";
    case "confirmed": return "blue";
    case "shipped": return "amber";
    case "cancelled": return "red";
    case "refunded": return "neutral";
    default: return "neutral";
  }
}

export function paymentTone(status: string): "green" | "amber" | "red" | "neutral" {
  if (status === "paid") return "green";
  if (status === "failed") return "red";
  if (status === "refunded") return "neutral";
  return "amber";
}

export function listingStatusTone(status: string): "green" | "amber" | "red" | "neutral" | "blue" {
  if (status === "active" || status === "approved") return "green";
  if (status === "pending") return "amber";
  if (status === "rejected") return "red";
  if (status === "sold") return "blue";
  return "neutral";
}

export function OrderStatusBadges({ order }: { order: Order }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <Badge tone={orderStatusTone(order.status)}>{order.status}</Badge>
      <Badge tone={paymentTone(order.paymentStatus)}>{order.paymentStatus}</Badge>
      {order.refundRequested && <Badge tone="amber">refund requested</Badge>}
    </span>
  );
}

function listingOf(order: Order) {
  const l: any = order.listingId;
  return { title: l?.title ?? "Listing", _id: l?._id ?? order.listingId, image: l?.images?.[0] };
}

export function OrdersList({
  orders, basePath, role,
}: {
  orders: Order[];
  basePath: string;
  role: "buyer" | "seller" | "admin";
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<{ order: Order; action: "ship" | "deliver" | "cancel" } | null>(null);
  const [reviewFor, setReviewFor] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  };

  const transition = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: string }) => api.patch(`/api/orders/${id}/${action}`),
    onSuccess: (_d, vars) => {
      toast.success(`Order marked as ${vars.action === "ship" ? "shipped" : vars.action}`);
      setConfirm(null);
      invalidate();
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not update order"),
  });

  const payMutation = useMutation({
    mutationFn: async (orderId: string) => api.post<{ checkoutUrl: string }>(`/api/orders/${orderId}/pay`),
    onSuccess: (d) => { window.location.href = d.checkoutUrl; },
    onError: (e: any) => toast.error(e?.message ?? "Could not start payment"),
  });

  const reviewMutation = useMutation({
    mutationFn: async () => api.post("/api/reviews", { orderId: reviewFor!._id, rating, comment }),
    onSuccess: () => {
      toast.success("Review submitted — thank you!");
      setReviewFor(null);
      setComment("");
      setRating(5);
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not submit review"),
  });

  if (!orders.length) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 px-6 py-14 text-center">
        <Package className="mx-auto size-10 text-muted-foreground" />
        <p className="mt-3 font-display text-xl text-charcoal">No orders yet</p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted-foreground">
          {role === "seller" ? "Paid orders from buyers will appear here for fulfilment." : "When you buy something, it will show up here with tracking and payment status."}
        </p>
        {role !== "seller" && <Button asChild className="mt-5"><Link href="/listings">Browse listings</Link></Button>}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Item</th>
                <th className="px-5 py-3.5 font-semibold">{role === "seller" ? "Buyer" : "Seller"}</th>
                <th className="px-5 py-3.5 font-semibold">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Date</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const listing = listingOf(o);
                const other: any = role === "seller" ? o.buyerId : o.sellerId;
                return (
                  <tr key={o._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-charcoal">#{String(o._id).slice(-8).toUpperCase()}</td>
                    <td className="px-5 py-4">
                      <Link href={`/listings/${listing._id}`} className="font-medium text-charcoal hover:text-brand-800">{listing.title}</Link>
                      <span className="block text-xs text-muted-foreground">{o.shippingAddress?.city ?? ""}</span>
                    </td>
                    <td className="px-5 py-4 text-charcoal/85">{other?.name ?? "—"}</td>
                    <td className="px-5 py-4 font-semibold text-charcoal">{formatBDT(o.amount)}</td>
                    <td className="px-5 py-4"><OrderStatusBadges order={o} /></td>
                    <td className="px-5 py-4 text-muted-foreground">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => router.push(`${basePath}/${o._id}`)}><Eye /> View</Button>
                        {role === "buyer" && o.paymentStatus === "unpaid" && o.status === "pending" && (
                          <Button size="sm" onClick={() => payMutation.mutate(o._id)} disabled={payMutation.isPending}>Pay now</Button>
                        )}
                        {role === "seller" && o.status === "confirmed" && o.paymentStatus === "paid" && (
                          <Button size="sm" onClick={() => setConfirm({ order: o, action: "ship" })}><Truck /> Ship</Button>
                        )}
                        {(role === "buyer" || role === "seller") && o.status === "shipped" && (
                          <Button size="sm" variant="secondary" onClick={() => setConfirm({ order: o, action: "deliver" })}><CheckCircle2 /> Delivered</Button>
                        )}
                        {role === "buyer" && o.status === "delivered" && (
                          <Button size="sm" variant="secondary" onClick={() => { setReviewFor(o); setRating(5); setComment(""); }}><Star /> Review</Button>
                        )}
                        {(role === "buyer" || role === "seller") && (o.status === "pending" || (o.status === "confirmed" && o.paymentStatus !== "paid")) && (
                          <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setConfirm({ order: o, action: "cancel" })}><XCircle /> Cancel</Button>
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

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(v) => !v && setConfirm(null)}
        title={confirm?.action === "ship" ? "Mark as shipped?" : confirm?.action === "deliver" ? "Confirm delivery?" : "Cancel this order?"}
        description={
          confirm?.action === "ship"
            ? "The buyer will be notified that the item is on its way."
            : confirm?.action === "deliver"
              ? "Confirm you have received the product. This lets you leave a seller review."
              : "This cancels the order. Paid orders require an admin refund instead."
        }
        confirmLabel={confirm?.action === "ship" ? "Mark shipped" : confirm?.action === "deliver" ? "Confirm delivered" : "Cancel order"}
        destructive={confirm?.action === "cancel"}
        busy={transition.isPending}
        onConfirm={() => confirm && transition.mutate({ id: confirm.order._id, action: confirm.action })}
      />

      {reviewFor && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
            <h3 className="font-display text-2xl text-charcoal">Review your purchase</h3>
            <p className="mt-1 text-sm text-muted-foreground">{listingOf(reviewFor).title}</p>
            <div className="mt-4 flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRating(s)} aria-label={`${s} star${s > 1 ? "s" : ""}`} aria-checked={rating === s} role="radio">
                  <Star className={`size-8 transition ${s <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-300 hover:text-amber-300"}`} />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium">{rating}/5</span>
            </div>
            <Textarea className="mt-4" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the product and seller? (optional)" maxLength={1000} />
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewFor(null)}>Cancel</Button>
              <Button onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending}>
                {reviewMutation.isPending ? "Submitting…" : "Submit review"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function useOrders(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  return useQuery<any>({
    queryKey: ["orders", qs],
    queryFn: () => api.get(`/api/orders?${qs}`),
  });
}

export function RecentReviews() {
  const { data: reviews } = useQuery<any[]>({
    queryKey: ["my-reviews"],
    queryFn: () => api.get("/api/reviews/mine"),
  });
  if (!reviews?.length) return <p className="text-sm text-muted-foreground">No reviews yet — review delivered orders to help other buyers.</p>;
  return (
    <ul className="divide-y divide-neutral-100">
      {reviews.slice(0, 5).map((r) => (
        <li key={r._id} className="py-3">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm font-medium text-charcoal">{r.listingId?.title ?? "Purchase"}</p>
            <RatingStars value={r.rating} className="size-3.5" />
          </div>
          {r.comment && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">“{r.comment}”</p>}
        </li>
      ))}
    </ul>
  );
}
