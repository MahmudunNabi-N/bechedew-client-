"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";

function FailedContent() {
  const params = useSearchParams();
  const reason = params.get("reason") ?? "failed";
  const orderId = params.get("orderId") ?? "";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <Card className="p-8 shadow-lift sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-red-50 text-red-700"><XCircle className="size-9" /></span>
        <h1 className="mt-5 font-display text-3xl text-charcoal">Payment {reason === "cancel" ? "cancelled" : "failed"}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your payment was not completed at SSLCommerz, so no order was confirmed and no money was taken by Bechedaw.
          {orderId ? " You can retry payment from My Orders." : ""} If money was deducted by your bank, it will be refunded by the gateway within a few business days.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {orderId ? (
            <Button asChild><Link href={`/dashboard/user/orders/${orderId}`}>Retry payment</Link></Button>
          ) : (
            <Button asChild><Link href="/listings">Browse listings</Link></Button>
          )}
          <Button asChild variant="outline"><Link href="/contact">Contact support</Link></Button>
        </div>
      </Card>
    </div>
  );
}

export default function CheckoutFailedPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>}>
      <FailedContent />
    </Suspense>
  );
}
