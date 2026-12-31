"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Paginated, Payment } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { paymentTone } from "@/components/dashboard-shared";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge, Card, PageHeader, Skeleton } from "@/components/ui/misc";

export default function AdminTransactionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const qs = new URLSearchParams({ page: String(page), limit: "15" });
  if (status) qs.set("status", status);
  if (search) qs.set("search", search);

  const { data, isLoading } = useQuery<Paginated<Payment & { order?: any }>>({
    queryKey: ["admin-transactions", qs.toString()],
    queryFn: () => api.get(`/api/payments?${qs}`),
  });

  const totalPaid = data?.results.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0) ?? 0;

  return (
    <div>
      <PageHeader title="Transactions" description="Every gateway attempt is stored with its transaction ID — paid, failed and refunded alike." />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search transaction ID…" className="pl-10" aria-label="Search transactions" />
        </div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-full sm:w-44" aria-label="Payment status">
          <option value="">All statuses</option>
          <option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
        </Select>
        {data && <p className="self-center text-sm text-muted-foreground">Paid on this page: <span className="font-semibold text-charcoal">{formatBDT(totalPaid)}</span></p>}
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data?.results.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No transactions yet. Gateway attempts will appear here.</Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead><tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground"><th className="px-5 py-3.5 font-semibold">Transaction ID</th><th className="px-5 py-3.5 font-semibold">Order</th><th className="px-5 py-3.5 font-semibold">Amount</th><th className="px-5 py-3.5 font-semibold">Method</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 font-semibold">Date</th></tr></thead>
                <tbody>
                  {data.results.map((p) => (
                    <tr key={p._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                      <td className="max-w-56 px-5 py-3.5 font-mono text-xs font-semibold"><span className="block truncate">{p.transactionId}</span>{(p as any).stripePaymentIntentId && <span className="mt-0.5 block truncate text-[11px] font-normal text-muted-foreground">{(p as any).stripePaymentIntentId}</span>}</td>
                      <td className="px-5 py-3.5 font-mono text-xs">#{String((p.order as any)?._id ?? p.orderId).slice(-8).toUpperCase()}</td>
                      <td className="px-5 py-3.5 font-semibold">{formatBDT(p.amount)}</td>
                      <td className="px-5 py-3.5 capitalize">{p.method ?? "stripe"}</td>
                      <td className="px-5 py-3.5"><Badge tone={paymentTone(p.status)}>{p.status}</Badge></td>
                      <td className="px-5 py-3.5 text-muted-foreground">{formatDate(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {data.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
