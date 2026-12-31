"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ComposedChart, Line, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Clock3, ListPlus, Package, Store, Users, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { StatCard } from "@/components/dashboard-shared";
import { PageHeader, Skeleton, Card } from "@/components/ui/misc";
import { Badge } from "@/components/ui/misc";

interface AdminAnalytics {
  totals: {
    totalUsers: number; totalSellers: number; pendingSellerApplications: number;
    pendingListings: number; totalListings: number; totalOrders: number; totalRevenue: number;
  };
  monthlyListings: { month: string; count: number }[];
  monthlyOrders: { month: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  listingStatusDistribution: { status: string; count: number }[];
  popularCategories: { name: string; count: number }[];
  sellerApprovalTrends: { month: string; status: string; count: number }[];
}

const PIE_COLORS = ["#2d5230", "#c6e265", "#38663a", "#f59e0b", "#b42318", "#94a3b8"];

export default function AdminOverviewPage() {
  const { data, isLoading, error } = useQuery<AdminAnalytics>({
    queryKey: ["admin-analytics"],
    queryFn: () => api.get<AdminAnalytics>("/api/analytics/admin"),
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Platform overview" description="Live aggregation analytics from MongoDB." />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      </div>
    );
  }
  if (error || !data) {
    return <PageHeader title="Platform overview" description={(error as Error)?.message ?? "Could not load analytics."} />;
  }

  const { totals } = data;
  const chartData = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return {
      month: key,
      listings: data.monthlyListings.find((m) => m.month === key)?.count ?? 0,
      orders: data.monthlyOrders.find((m) => m.month === key)?.count ?? 0,
      revenue: data.monthlyRevenue.find((m) => m.month === key)?.revenue ?? 0,
    };
  });

  return (
    <div>
      <PageHeader title="Platform overview" description="Computed server-side with MongoDB aggregation pipelines." />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total users" value={String(totals.totalUsers)} icon={<Users className="size-5" />} />
        <StatCard title="Total sellers" value={String(totals.totalSellers)} subtitle={`${totals.pendingSellerApplications} applications pending`} icon={<Store className="size-5" />} />
        <StatCard title="Total listings" value={String(totals.totalListings)} subtitle={`${totals.pendingListings} awaiting moderation`} icon={<ListPlus className="size-5" />} />
        <StatCard title="Total orders" value={String(totals.totalOrders)} icon={<Package className="size-5" />} />
        <StatCard title="Total revenue (paid)" value={formatBDT(totals.totalRevenue)} icon={<Wallet className="size-5" />} />
        <StatCard title="Pending reviews" value={String(totals.pendingListings + totals.pendingSellerApplications)} subtitle="Listings + seller applications" icon={<Clock3 className="size-5" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Card className="p-6 xl:col-span-3">
          <h2 className="font-display text-xl text-charcoal">Listings & orders trend (12 months)</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e2d9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8a8478" />
                <YAxis tick={{ fontSize: 12 }} stroke="#8a8478" allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e7e2d9" }} />
                <Legend />
                <Bar dataKey="listings" name="Listings" fill="#2d5230" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="orders" name="Orders" stroke="#b7d94e" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 xl:col-span-2">
          <h2 className="font-display text-xl text-charcoal">Listing status distribution</h2>
          {data.listingStatusDistribution.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.listingStatusDistribution} dataKey="count" nameKey="status" innerRadius={55} outerRadius={88} paddingAngle={2}>
                    {data.listingStatusDistribution.map((entry, i) => <Cell key={entry.status} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e7e2d9" }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-14 text-center text-sm text-muted-foreground">No listings yet.</p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Card className="p-6 xl:col-span-3">
          <h2 className="font-display text-xl text-charcoal">Monthly revenue</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e2d9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8a8478" />
                <YAxis tick={{ fontSize: 12 }} stroke="#8a8478" tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} width={52} />
                <Tooltip formatter={(value: number) => [formatBDT(value), "Revenue"]} contentStyle={{ borderRadius: 12, border: "1px solid #e7e2d9" }} />
                <Bar dataKey="revenue" name="Revenue" fill="#38663a" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 xl:col-span-2">
          <h2 className="font-display text-xl text-charcoal">Popular categories</h2>
          <ul className="mt-4 space-y-2.5">
            {data.popularCategories.length ? data.popularCategories.map((c) => (
              <li key={c.name} className="flex items-center justify-between rounded-xl bg-cream px-4 py-2.5 text-sm">
                <span className="font-medium text-charcoal">{c.name}</span>
                <Badge tone="green">{c.count} listings</Badge>
              </li>
            )) : <li className="text-sm text-muted-foreground">No category data yet.</li>}
          </ul>
          <h3 className="mt-6 font-semibold text-charcoal">Seller approval trends</h3>
          <ul className="mt-3 space-y-1.5 text-sm">
            {data.sellerApprovalTrends.length ? data.sellerApprovalTrends.slice(-6).map((t, i) => (
              <li key={i} className="flex justify-between"><span className="text-muted-foreground">{t.month} · {t.status}</span><span className="font-semibold">{t.count}</span></li>
            )) : <li className="text-muted-foreground">No reviewed applications yet.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}
