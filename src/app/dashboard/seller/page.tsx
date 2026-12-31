"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BadgeDollarSign, Boxes, Clock3, Package, ShieldAlert, Store, Truck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/components/providers";
import { StatCard, orderStatusTone } from "@/components/dashboard-shared";
import { Button } from "@/components/ui/button";
import { Badge, Card, PageHeader, Skeleton } from "@/components/ui/misc";

interface SellerAnalytics {
  totalListings: number;
  pendingShipments: number;
  totalRevenue: number;
  totalPaidOrders: number;
  listingsByStatus: { status: string; count: number }[];
  ordersByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number; orders: number }[];
}

export default function SellerOverviewPage() {
  const { user } = useAuth();
  const approved = user?.sellerStatus === "approved" || user?.role === "admin";

  const { data, isLoading } = useQuery<SellerAnalytics>({
    queryKey: ["seller-analytics"],
    queryFn: () => api.get<SellerAnalytics>("/api/analytics/seller"),
    enabled: Boolean(approved),
  });

  if (!user) return <Skeleton className="h-96" />;

  if (!approved) {
    return (
      <div>
        <PageHeader title="Seller application" description="Your seller journey starts with a quick review by our admin team." />
        <Card className="border-amber-200 bg-amber-50 p-7">
          <p className="flex items-center gap-2 font-display text-2xl text-amber-900"><ShieldAlert className="size-6" /> {user.sellerStatus === "rejected" ? "Application rejected" : "Application pending"}</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-amber-900/80">
            {user.sellerStatus === "rejected"
              ? "Your application was rejected. Check your notifications for details, then submit a corrected application."
              : "Our admins are reviewing your business details and NID document. You'll be notified as soon as a decision is made. Pending sellers can't create listings yet — but you can still buy from the marketplace."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild><Link href="/become-seller"><Store /> View application</Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard/seller/purchases"><Package /> My purchases</Link></Button>
          </div>
        </Card>
      </div>
    );
  }

  const countStatus = (arr: { status: string; count: number }[] | undefined, s: string) => arr?.find((x) => x.status === s)?.count ?? 0;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={user.businessName ? `${user.businessName} — here's how your shop is performing.` : "Here's how your shop is performing."}
        action={<Button asChild><Link href="/dashboard/seller/listings/create">+ New listing</Link></Button>}
      />

      {isLoading || !data ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total listings" value={String(data.totalListings)} subtitle={`${countStatus(data.listingsByStatus, "active") + countStatus(data.listingsByStatus, "approved")} live`} icon={<Boxes className="size-5" />} />
            <StatCard title="Pending moderation" value={String(countStatus(data.listingsByStatus, "pending"))} subtitle="Awaiting admin review" icon={<Clock3 className="size-5" />} />
            <StatCard title="Total sales revenue" value={formatBDT(data.totalRevenue)} subtitle={`${data.totalPaidOrders} paid orders`} icon={<BadgeDollarSign className="size-5" />} />
            <StatCard title="Pending shipments" value={String(data.pendingShipments)} subtitle="Paid orders to ship" icon={<Truck className="size-5" />} />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-5">
            <Card className="p-6 xl:col-span-3">
              <h2 className="font-display text-xl text-charcoal">Monthly revenue</h2>
              {data.revenueByMonth.length ? (
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.revenueByMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e2d9" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#8a8478" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#8a8478" tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} width={52} />
                      <Tooltip formatter={(value: number) => [formatBDT(value), "Revenue"]} contentStyle={{ borderRadius: 12, border: "1px solid #e7e2d9" }} />
                      <Bar dataKey="revenue" fill="#2d5230" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No paid sales yet. Ship your first order to start earning.</p>
              )}
            </Card>

            <Card className="p-6 xl:col-span-2">
              <h2 className="font-display text-xl text-charcoal">Orders by status</h2>
              <ul className="mt-4 space-y-3">
                {data.ordersByStatus.length ? data.ordersByStatus.map((o) => (
                  <li key={o.status} className="flex items-center justify-between rounded-xl bg-cream px-4 py-3">
                    <Badge tone={orderStatusTone(o.status)}>{o.status}</Badge>
                    <span className="font-display text-xl text-charcoal">{o.count}</span>
                  </li>
                )) : <li className="text-sm text-muted-foreground">No orders received yet.</li>}
              </ul>
              <h3 className="mt-6 font-semibold text-charcoal">Listings by status</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {data.listingsByStatus.map((l) => (
                  <li key={l.status} className="flex justify-between"><span className="capitalize text-muted-foreground">{l.status}</span><span className="font-semibold">{l.count}</span></li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
