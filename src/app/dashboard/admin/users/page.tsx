"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Eye, Search, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { AppUser, Paginated } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge, Card, PageHeader, Skeleton } from "@/components/ui/misc";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState<AppUser | null>(null);
  const [banTarget, setBanTarget] = useState<AppUser | null>(null);

  const qs = new URLSearchParams({ page: String(page), limit: "15" });
  if (debounced) qs.set("search", debounced);
  if (role) qs.set("role", role);

  const { data, isLoading } = useQuery<Paginated<AppUser>>({
    queryKey: ["admin-users", qs.toString()],
    queryFn: () => api.get(`/api/users?${qs}`),
  });

  const { data: detail } = useQuery<any>({
    queryKey: ["admin-user-detail", selected?._id],
    queryFn: () => api.get(`/api/users/${selected!._id}`),
    enabled: Boolean(selected),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-users"] });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) => api.patch(`/api/users/${id}`, body),
    onSuccess: () => { toast.success("User updated"); setBanTarget(null); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update user"),
  });

  return (
    <div>
      <PageHeader title="Manage users" description="Search members, inspect their activity, ban abusive accounts or promote trusted buyers to sellers." />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); clearTimeout((window as any).__t); (window as any).__t = setTimeout(() => setDebounced(e.target.value), 350); }}
            placeholder="Search name or email…"
            className="pl-10"
            aria-label="Search users"
          />
        </div>
        <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="w-full sm:w-44" aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="seller">Seller</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data?.results.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No users match your search.</Card>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3.5 font-semibold">User</th>
                    <th className="px-5 py-3.5 font-semibold">Role</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Joined</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((u) => (
                    <tr key={u._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10"><AvatarImage src={u.profileImage || ""} alt="" /><AvatarFallback className="bg-brand-700 text-xs font-bold text-white">{u.name.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
                          <span><span className="block font-medium text-charcoal">{u.name}</span><span className="block text-xs text-muted-foreground">{u.email}</span></span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone="neutral">{u.role}{u.role === "seller" ? ` · ${u.sellerStatus}` : ""}</Badge></td>
                      <td className="px-5 py-3.5">{u.isBanned ? <Badge tone="red">banned</Badge> : <Badge tone="green">active</Badge>}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => setSelected(u)}><Eye /> View</Button>
                          {u.role === "user" && !u.isBanned && (
                            <Button size="sm" variant="secondary" onClick={() => update.mutate({ id: u._id, body: { role: "seller" } })}><Store /> Promote to seller</Button>
                          )}
                          <Button size="sm" variant={u.isBanned ? "secondary" : "ghost"} className={u.isBanned ? "" : "text-red-700 hover:bg-red-50"} onClick={() => setBanTarget(u)}>
                            {u.isBanned ? <><CheckCircle2 /> Unban</> : <><Ban /> Ban</>}
                          </Button>
                        </div>
                      </td>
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

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4 py-6" role="dialog" aria-modal="true">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-lift scrollbar-thin">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="flex items-center gap-2 font-display text-2xl text-charcoal"><UserRound className="size-6 text-brand-700" /> {selected.name}</h2>
                <p className="text-sm text-muted-foreground">{selected.email} · {selected.role}{selected.role === "seller" ? ` · ${selected.sellerStatus}` : ""}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Close</Button>
            </div>
            {detail ? (
              <div className="mt-5 space-y-5 text-sm">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-cream p-3"><p className="text-muted-foreground">Orders</p><p className="font-display text-2xl">{detail.orders?.length ?? 0}</p></div>
                  <div className="rounded-xl bg-cream p-3"><p className="text-muted-foreground">Listings</p><p className="font-display text-2xl">{detail.listings?.length ?? 0}</p></div>
                  <div className="rounded-xl bg-cream p-3"><p className="text-muted-foreground">Status</p><p className="font-display text-2xl">{detail.user?.isBanned ? "Banned" : "Active"}</p></div>
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal">Recent orders</h3>
                  {detail.orders?.length ? <ul className="mt-2 divide-y divide-neutral-100">{detail.orders.slice(0, 5).map((o: any) => <li key={o._id} className="flex justify-between py-2"><span className="font-mono text-xs">#{String(o._id).slice(-8)}</span><span>৳{o.amount?.toLocaleString("en-IN")}</span><span className="capitalize">{o.status} · {o.paymentStatus}</span></li>)}</ul> : <p className="text-muted-foreground">No orders.</p>}
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal">Recent listings</h3>
                  {detail.listings?.length ? <ul className="mt-2 divide-y divide-neutral-100">{detail.listings.slice(0, 5).map((l: any) => <li key={l._id} className="flex justify-between py-2"><span className="truncate">{l.title}</span><span className="capitalize">{l.status}</span></li>)}</ul> : <p className="text-muted-foreground">No listings.</p>}
                </div>
              </div>
            ) : <Skeleton className="mt-5 h-40" />}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(v) => !v && setBanTarget(null)}
        title={banTarget?.isBanned ? "Unban this user?" : "Ban this user?"}
        description={banTarget?.isBanned ? `${banTarget.name} will regain access to marketplace actions.` : `${banTarget?.name} will be blocked from protected marketplace operations (orders, listings, reviews).`}
        confirmLabel={banTarget?.isBanned ? "Unban" : "Ban user"}
        destructive={!banTarget?.isBanned}
        busy={update.isPending}
        onConfirm={() => banTarget && update.mutate({ id: banTarget._id, body: { isBanned: !banTarget.isBanned } })}
      />
    </div>
  );
}
