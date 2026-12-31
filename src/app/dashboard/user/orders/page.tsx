"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { OrdersList } from "@/components/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { Select } from "@/components/ui/input";

export default function UserOrdersPage() {
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);

  const qs = new URLSearchParams({ as: "buyer", page: String(page), limit: "12" });
  if (status) qs.set("status", status);
  if (paymentStatus) qs.set("paymentStatus", paymentStatus);

  const { data, isLoading } = useQuery<Paginated<Order>>({
    queryKey: ["orders", qs.toString()],
    queryFn: () => api.get<Paginated<Order>>(`/api/orders?${qs}`),
  });

  return (
    <div>
      <PageHeader title="My Orders" description="Track payments, deliveries and reviews for everything you've bought." />
      <div className="mb-5 flex flex-wrap gap-3">
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-48" aria-label="Filter by order status">
          <option value="">All order statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </Select>
        <Select value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }} className="w-48" aria-label="Filter by payment status">
          <option value="">All payment statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : (
        <OrdersList orders={data?.results ?? []} basePath="/dashboard/user/orders" role="buyer" />
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
