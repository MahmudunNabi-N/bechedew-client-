"use client";

import { use, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, Download, MapPin, Phone, Star, Truck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Order, Payment } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { OrderStatusBadges } from "@/components/dashboard-shared";
import { RatingStars } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, Field, PageHeader, Skeleton } from "@/components/ui/misc";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STEPS = ["pending", "confirmed", "shipped", "delivered"] as const;

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [confirmDeliver, setConfirmDeliver] = useState(false);

  const { data, isLoading, error } = useQuery<{ order: Order; payment: Payment | null }>({
    queryKey: ["order", id],
    queryFn: () => api.get(`/api/orders/${id}`),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["order", id] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  };

  const deliver = useMutation({
    mutationFn: () => api.patch(`/api/orders/${id}/deliver`),
    onSuccess: () => { toast.success("Delivery confirmed — you can now leave a review"); setConfirmDeliver(false); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not confirm delivery"),
  });

  const ship = useMutation({
    mutationFn: () => api.patch(`/api/orders/${id}/ship`),
    onSuccess: () => { toast.success("Order marked as shipped"); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not mark as shipped"),
  });

  const cancel = useMutation({
    mutationFn: () => api.patch(`/api/orders/${id}/cancel`),
    onSuccess: () => { toast.success("Order cancelled"); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not cancel order"),
  });

  const refundRequest = useMutation({
    mutationFn: () => api.post(`/api/orders/${id}/refund-request`),
    onSuccess: () => { toast.success("Refund requested — an admin will review it"); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not request refund"),
  });

  const pay = useMutation({
    mutationFn: () => api.post<{ gatewayUrl: string }>(`/api/orders/${id}/pay`),
    onSuccess: (d) => { window.location.href = d.gatewayUrl; },
    onError: (e: any) => toast.error(e?.message ?? "Could not start payment"),
  });

  const review = useMutation({
    mutationFn: () => api.post("/api/reviews", { orderId: id, rating, comment }),
    onSuccess: () => { toast.success("Review submitted"); setComment(""); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not submit review"),
  });

  if (isLoading) return <Skeleton className="h-96" />;
  if (error || !data?.order) {
    return <EmptyState title="Order not found" description={(error as Error)?.message ?? "This order doesn't exist or you don't have access."} action={<Button asChild variant="outline"><Link href="/dashboard/user/orders">Back to orders</Link></Button>} />;
  }

  const { order, payment } = data;
  const listing: any = order.listingId;
  const buyer: any = order.buyerId;
  const seller: any = order.sellerId;
  const stepIndex = STEPS.indexOf(order.status as any);
  const isBuyerView = pathnameIsBuyer();

  function pathnameIsBuyer() {
    return typeof window !== "undefined" && window.location.pathname.includes("/dashboard/user/");
  }

  const downloadReceipt = () => {
    const lines = [
      "Bechedaw.com — Payment Receipt",
      `Order ID: ${order._id}`,
      `Item: ${listing?.title ?? ""}`,
      `Amount: ${formatBDT(order.amount)}`,
      `Payment status: ${order.paymentStatus}`,
      `Order status: ${order.status}`,
      `Transaction: ${payment?.transactionId ?? "—"}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Buyer: ${buyer?.name ?? ""}`,
      `Seller: ${seller?.name ?? ""}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bechedaw-receipt-${String(order._id).slice(-8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <button onClick={() => router.back()} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft className="size-4" /> Back</button>
      <PageHeader title={`Order #${String(order._id).slice(-8).toUpperCase()}`} description={`Placed ${formatDate(order.createdAt)}`} action={<OrderStatusBadges order={order} />} />

      {/* Timeline */}
      {stepIndex >= 0 && order.status !== "cancelled" && order.status !== "refunded" && (
        <Card className="mb-6 p-6">
          <ol className="flex items-center">
            {STEPS.map((s, i) => (
              <li key={s} className="flex flex-1 items-center last:flex-none">
                <span className="flex flex-col items-center gap-1.5">
                  <span className={cn("grid size-9 place-items-center rounded-full border-2 text-xs font-bold", i <= stepIndex ? "border-brand-600 bg-brand-700 text-white" : "border-neutral-300 bg-white text-muted-foreground")}>
                    {i + 1}
                  </span>
                  <span className={cn("text-[11px] font-semibold capitalize", i <= stepIndex ? "text-brand-800" : "text-muted-foreground")}>{s}</span>
                </span>
                {i < STEPS.length - 1 && <span className={cn("mx-2 h-0.5 flex-1", i < stepIndex ? "bg-brand-600" : "bg-neutral-200")} />}
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Card className="p-6">
            <h2 className="font-display text-xl text-charcoal">Item</h2>
            <div className="mt-4 flex gap-4">
              {listing?.images?.[0] && (
                <span className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                  <Image src={listing.images[0]} alt="" fill sizes="96px" className="object-cover" />
                </span>
              )}
              <div>
                <Link href={`/listings/${listing?._id}`} className="font-semibold text-charcoal hover:text-brand-800">{listing?.title}</Link>
                <p className="mt-0.5 text-sm text-muted-foreground">{listing?.location}</p>
                <p className="mt-1 font-display text-xl text-brand-800">{formatBDT(order.amount)}</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 border-t border-neutral-100 pt-4 text-sm sm:grid-cols-2">
              <p><span className="text-muted-foreground">Seller:</span> <span className="font-medium">{seller?.name}</span>{seller?.businessName ? ` (${seller.businessName})` : ""}</p>
              <p><span className="text-muted-foreground">Buyer:</span> <span className="font-medium">{buyer?.name}</span></p>
              <p className="flex items-start gap-1.5"><MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {order.shippingAddress?.address}, {order.shippingAddress?.city}</p>
              <p className="flex items-start gap-1.5"><Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {order.shippingAddress?.phone}</p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl text-charcoal">Payment</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd className="font-semibold capitalize">{order.paymentStatus}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Amount</dt><dd className="font-semibold">{formatBDT(order.amount)}</dd></div>
              {payment && <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Transaction ID</dt><dd className="break-all font-mono text-xs font-semibold">{payment.transactionId}</dd></div>}
              {payment && <div className="flex justify-between"><dt className="text-muted-foreground">Method</dt><dd className="font-medium capitalize">{payment.method}</dd></div>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {order.paymentStatus === "unpaid" && order.status === "pending" && isBuyerView && (
                <Button onClick={() => pay.mutate()} disabled={pay.isPending}><CreditCard /> Pay via SSLCommerz</Button>
              )}
              {order.paymentStatus === "paid" && <Button variant="outline" onClick={downloadReceipt}><Download /> Download receipt</Button>}
              {order.paymentStatus === "paid" && isBuyerView && !order.refundRequested && order.status !== "refunded" && (
                <Button variant="outline" className="text-red-700 hover:bg-red-50" onClick={() => refundRequest.mutate()} disabled={refundRequest.isPending}>Request refund</Button>
              )}
              {order.refundRequested && <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">Refund requested — pending admin review</span>}
            </div>
          </Card>

          {order.status === "delivered" && isBuyerView && (
            <Card className="p-6">
              <h2 className="font-display text-xl text-charcoal">Review this order</h2>
              <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setRating(s)} role="radio" aria-checked={rating === s} aria-label={`${s} stars`}>
                    <Star className={cn("size-8", s <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-300")} />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium">{rating}/5</span>
              </div>
              <div className="mt-4">
                <Field label="Comment (optional)">
                  <Textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the product and seller?" maxLength={1000} />
                </Field>
              </div>
              <Button className="mt-4" onClick={() => review.mutate()} disabled={review.isPending}>
                {review.isPending ? "Submitting…" : "Submit review"}
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">One review per order. If you already reviewed, the server will tell you.</p>
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="font-display text-xl text-charcoal">Actions</h2>
            <div className="mt-4 space-y-2">
              {isBuyerView && order.status === "shipped" && (
                confirmDeliver ? (
                  <div className="rounded-xl bg-brand-50 p-4">
                    <p className="text-sm font-medium text-brand-900">Confirm you received the item?</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={() => deliver.mutate()} disabled={deliver.isPending}>Yes, delivered</Button>
                      <Button size="sm" variant="outline" onClick={() => setConfirmDeliver(false)}>Not yet</Button>
                    </div>
                  </div>
                ) : (
                  <Button className="w-full" onClick={() => setConfirmDeliver(true)}><Truck /> Mark as delivered</Button>
                )
              )}
              {!isBuyerView && order.status === "confirmed" && order.paymentStatus === "paid" && (
                <Button className="w-full" onClick={() => ship.mutate()} disabled={ship.isPending}><Truck /> Mark as shipped</Button>
              )}
              {(order.status === "pending" || (order.status === "confirmed" && order.paymentStatus !== "paid")) && (
                <Button variant="outline" className="w-full text-red-700 hover:bg-red-50" onClick={() => cancel.mutate()} disabled={cancel.isPending}>Cancel order</Button>
              )}
              {order.status === "delivered" && (
                <p className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-900">
                  <RatingStars value={5} className="size-4" /> Order completed
                </p>
              )}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Status changes notify the other party. Only valid transitions are allowed by the server.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
