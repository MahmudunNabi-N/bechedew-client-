"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";
import { OrdersList } from "@/components/dashboard-shared";
import { PageHeader, Skeleton } from "@/components/ui/misc";

export default function SellerPurchasesPage() {
  const { data, isLoading } = useQuery<Paginated<Order>>({
    queryKey: ["orders", "as=buyer-seller"],
    queryFn: () => api.get<Paginated<Order>>("/api/orders?as=buyer&page=1&limit=12"),
  });

  return (
    <div>
      <PageHeader title="My purchases" description="Sellers can buy too — orders you've placed as a buyer." />
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : (
        <OrdersList orders={data?.results ?? []} basePath="/dashboard/seller/purchases" role="buyer" />
      )}
    </div>
  );
}
