"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { OrdersList } from "@/components/dashboard-shared";
import { Button } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { Select } from "@/components/ui/input";

export default function SellerSalesPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const qs = new URLSearchParams({ as: "seller", page: String(page), limit: "12" });
  if (status) qs.set("status", status);

  const { data, isLoading } = useQuery<Paginated<Order>>({
    queryKey: ["orders", qs.toString()],
    queryFn: () => api.get<Paginated<Order>>(`/api/orders?${qs}`),
  });

  return (
    <div>
      <PageHeader title="Sales" description="Orders buyers placed with you. Ship paid confirmed orders promptly to earn great reviews." />
      <div className="mb-5">
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-52" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending payment</option>
          <option value="confirmed">Confirmed (to ship)</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </Select>
      </div>
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : (
        <OrdersList orders={data?.results ?? []} basePath="/dashboard/seller/sales" role="seller" />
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
