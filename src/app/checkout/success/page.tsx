"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";
  const [attempts, setAttempts] = useState(0);

  const { data, isLoading } = useQuery<{ order: Order }>({
    queryKey: ["checkout-success", orderId],
    queryFn: () => api.get(`/api/orders/${orderId}`),
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const status = (query.state.data as any)?.order?.paymentStatus;
      return status === "paid" ? false : 2000;
    },
  });

  useEffect(() => {
    if (data?.order?.paymentStatus === "paid") return;
    if (!orderId) return;
    const t = setInterval(() => setAttempts((a) => a + 1), 2000);
    return () => clearInterval(t);
  }, [data, orderId]);

  const paid = data?.order?.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <Card className="p-8 shadow-lift sm:p-10">
        {paid ? (
          <>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700"><CheckCircle2 className="size-9" /></span>
            <h1 className="mt-5 font-display text-3xl text-charcoal">Payment successful</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Stripe confirmed your payment via webhook and our server verified it. The seller has been notified and will ship soon.
            </p>
          </>
        ) : (
          <>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-amber-50 text-amber-700"><Loader2 className="size-8 animate-spin" /></span>
            <h1 className="mt-5 font-display text-3xl text-charcoal">Verifying payment…</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              We are waiting for Stripe&apos;s signed webhook to confirm your payment. This usually takes a few seconds — your order is <strong>not</strong> marked paid until it arrives.
            </p>
          </>
        )}

        {data?.order && (
          <dl className="mx-auto mt-6 max-w-sm space-y-2 rounded-2xl bg-cream p-4 text-left text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Order ID</dt><dd className="font-mono text-xs font-semibold">{data.order._id}</dd></div>
            {params.get("session_id") && <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Stripe session</dt><dd className="break-all font-mono text-[11px] font-semibold">{params.get("session_id")}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted-foreground">Amount</dt><dd className="font-semibold">{formatBDT(data.order.amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Payment</dt><dd className="font-semibold capitalize">{data.order.paymentStatus}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd className="font-semibold capitalize">{data.order.status}</dd></div>
          </dl>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/dashboard/user/orders">Track my order</Link></Button>
          <Button asChild variant="outline"><Link href="/listings">Continue shopping</Link></Button>
        </div>
        {!paid && attempts > 6 && (
          <p className="mt-4 text-xs text-muted-foreground">
            Taking longer than usual? Your payment may still be processing — check “My Orders” in a few minutes.
          </p>
        )}
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>}>
      <SuccessContent />
    </Suspense>
  );
}
