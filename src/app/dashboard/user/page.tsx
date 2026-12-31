"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, Package, ShoppingBag, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import type { AppUser, Order, Paginated } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/components/providers";
import { OrderStatusBadges, RecentReviews, StatCard } from "@/components/dashboard-shared";
import { Button } from "@/components/ui/button";
import { Card, PageHeader, Skeleton } from "@/components/ui/misc";

export default function UserOverviewPage() {
  const { user } = useAuth();

  const { data: ordersData, isLoading } = useQuery<Paginated<Order>>({
    queryKey: ["orders", "as=buyer"],
    queryFn: () => api.get<Paginated<Order>>("/api/orders?as=buyer&page=1&limit=5"),
  });

  if (!user) return <Skeleton className="h-64" />;
  const stats = user.stats ?? { totalOrders: 0, totalSpent: 0, wishlistCount: user.wishlist?.length ?? 0, reviewCount: 0 };

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="Here's what's happening with your Bechedaw account."
        action={<Button asChild variant="outline"><Link href="/listings">Continue shopping <ArrowRight /></Link></Button>}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total orders" value={String(stats.totalOrders)} icon={<Package className="size-5" />} />
        <StatCard title="Total amount spent" value={formatBDT(stats.totalSpent)} subtitle="Paid orders only" icon={<Wallet className="size-5" />} />
        <StatCard title="Wishlist items" value={String(stats.wishlistCount)} icon={<Heart className="size-5" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl text-charcoal"><ShoppingBag className="size-5 text-brand-700" /> Recent orders</h2>
            <Link href="/dashboard/user/orders" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : ordersData?.results.length ? (
            <ul className="divide-y divide-neutral-100">
              {ordersData.results.map((o) => {
                const l: any = o.listingId;
                return (
                  <li key={o._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <Link href={`/dashboard/user/orders/${o._id}`} className="block truncate font-medium text-charcoal hover:text-brand-800">{l?.title ?? "Order"}</Link>
                      <span className="text-xs text-muted-foreground">#{String(o._id).slice(-8).toUpperCase()} · {formatBDT(o.amount)}</span>
                    </div>
                    <OrderStatusBadges order={o} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">No orders yet. <Link className="font-semibold text-brand-700 hover:underline" href="/listings">Browse listings</Link> to make your first purchase.</p>
          )}
        </Card>

        <Card className="p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-xl text-charcoal">Recent reviews</h2>
            <Link href="/dashboard/user/reviews" className="text-sm font-semibold text-brand-700 hover:underline">All reviews</Link>
          </div>
          <RecentReviews />
        </Card>
      </div>
    </div>
  );
}
