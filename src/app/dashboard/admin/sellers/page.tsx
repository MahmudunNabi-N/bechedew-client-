"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Eye, FileText, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { AppUser, Paginated, SellerApplication } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge, Card, PageHeader, Skeleton } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export default function AdminSellersPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"applications" | "sellers">("applications");
  const [appStatus, setAppStatus] = useState("pending");
  const [sellerStatus, setSellerStatus] = useState("");
  const [selectedApp, setSelectedApp] = useState<SellerApplication | null>(null);
  const [rejectTarget, setRejectTarget] = useState<SellerApplication | null>(null);
  const [banTarget, setBanTarget] = useState<AppUser | null>(null);
  const [page, setPage] = useState(1);

  const appsQuery = useQuery<Paginated<SellerApplication>>({
    queryKey: ["admin-applications", appStatus, page],
    queryFn: () => api.get(`/api/sellers/admin/applications?status=${appStatus}&page=${page}&limit=15`),
    enabled: tab === "applications",
  });

  const sellersQuery = useQuery<Paginated<AppUser>>({
    queryKey: ["admin-sellers", sellerStatus, page],
    queryFn: () => api.get(`/api/sellers/admin/sellers?page=${page}&limit=15${sellerStatus ? `&status=${sellerStatus}` : ""}`),
    enabled: tab === "sellers",
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    queryClient.invalidateQueries({ queryKey: ["admin-sellers"] });
  };

  const review = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "approved" | "rejected" }) =>
      api.patch(`/api/sellers/admin/applications/${id}`, { status, rejectionReason: "" }),
    onSuccess: (_d, vars) => { toast.success(`Application ${vars.status}`); setRejectTarget(null); setSelectedApp(null); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update application"),
  });

  const banSeller = useMutation({
    mutationFn: ({ id, isBanned }: { id: string; isBanned: boolean }) => api.patch(`/api/sellers/admin/${id}/ban`, { isBanned }),
    onSuccess: () => { toast.success("Seller updated"); setBanTarget(null); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update seller"),
  });

  const pendingCount = appsQuery.data?.total ?? 0;

  return (
    <div>
      <PageHeader title="Manage sellers" description="Review business applications with NID documents, and manage approved sellers." />

      <div className="mb-6 flex gap-2" role="tablist" aria-label="Seller views">
        <Button variant={tab === "applications" ? "default" : "outline"} onClick={() => { setTab("applications"); setPage(1); }}>
          Applications{tab === "applications" && appStatus === "pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
        </Button>
        <Button variant={tab === "sellers" ? "default" : "outline"} onClick={() => { setTab("sellers"); setPage(1); }}>All sellers</Button>
      </div>

      {tab === "applications" ? (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {["pending", "approved", "rejected"].map((s) => (
              <Button key={s} size="sm" variant={appStatus === s ? "default" : "outline"} onClick={() => { setAppStatus(s); setPage(1); }} className="capitalize">{s}</Button>
            ))}
          </div>
          {appsQuery.isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
          ) : !appsQuery.data?.results.length ? (
            <Card className="p-10 text-center text-sm text-muted-foreground">No {appStatus} applications.</Card>
          ) : (
            <div className="space-y-4">
              {appsQuery.data.results.map((a) => {
                const u: any = a.userId;
                return (
                  <Card key={a._id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-12"><AvatarImage src={u?.profileImage ?? ""} alt="" /><AvatarFallback className="bg-brand-700 font-bold text-white">{(u?.name ?? "?").slice(0, 1)}</AvatarFallback></Avatar>
                        <div>
                          <p className="font-semibold text-charcoal">{a.businessName}</p>
                          <p className="text-sm text-muted-foreground">{u?.name} · {u?.email} · {u?.phone ?? "no phone"}</p>
                          <p className="text-xs text-muted-foreground">Applied {formatDate(a.createdAt)}</p>
                        </div>
                      </div>
                      <Badge tone={a.status === "approved" ? "green" : a.status === "rejected" ? "red" : "amber"}>{a.status}</Badge>
                    </div>
                    {a.businessDescription && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{a.businessDescription}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => setSelectedApp(a)}><Eye /> Review details</Button>
                      {a.status === "pending" && (
                        <>
                          <Button size="sm" onClick={() => review.mutate({ id: a._id, status: "approved" })} disabled={review.isPending}><CheckCircle2 /> Approve</Button>
                          <Button size="sm" variant="outline" className="text-red-700 hover:bg-red-50" onClick={() => setRejectTarget(a)}><XCircle /> Reject</Button>
                        </>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {["", "approved", "pending", "rejected"].map((s) => (
              <Button key={s || "all"} size="sm" variant={sellerStatus === s ? "default" : "outline"} onClick={() => { setSellerStatus(s); setPage(1); }} className="capitalize">{s || "All"}</Button>
            ))}
          </div>
          {sellersQuery.isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : !sellersQuery.data?.results.length ? (
            <Card className="p-10 text-center text-sm text-muted-foreground">No sellers in this view.</Card>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead><tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground"><th className="px-5 py-3.5 font-semibold">Seller</th><th className="px-5 py-3.5 font-semibold">Business</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 font-semibold">Joined</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
                  <tbody>
                    {sellersQuery.data.results.map((s) => (
                      <tr key={s._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                        <td className="px-5 py-3.5"><div className="flex items-center gap-3"><Avatar className="size-10"><AvatarImage src={s.profileImage ?? ""} alt="" /><AvatarFallback className="bg-brand-700 text-xs font-bold text-white">{s.name.slice(0, 1)}</AvatarFallback></Avatar><span><span className="block font-medium">{s.name}</span><span className="block text-xs text-muted-foreground">{s.email}</span></span></div></td>
                        <td className="px-5 py-3.5">{s.businessName || "—"}</td>
                        <td className="px-5 py-3.5">{s.isBanned ? <Badge tone="red">suspended</Badge> : <Badge tone={s.sellerStatus === "approved" ? "green" : "amber"}>{s.sellerStatus}</Badge>}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{formatDate(s.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right"><Button size="sm" variant={s.isBanned ? "secondary" : "ghost"} className={s.isBanned ? "" : "text-red-700 hover:bg-red-50"} onClick={() => setBanTarget(s)}>{s.isBanned ? "Reinstate" : <><Ban /> Suspend</>}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Application review drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-2xl text-charcoal">Application review</h2>
              <Button variant="ghost" size="sm" onClick={() => setSelectedApp(null)}>Close</Button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Applicant</dt><dd className="font-medium">{(selectedApp.userId as any)?.name} ({(selectedApp.userId as any)?.email})</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Business</dt><dd className="font-medium">{selectedApp.businessName}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Phone</dt><dd className="font-medium">{selectedApp.phone || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd><Badge tone={selectedApp.status === "approved" ? "green" : selectedApp.status === "rejected" ? "red" : "amber"}>{selectedApp.status}</Badge></dd></div>
            </dl>
            {selectedApp.businessDescription && <p className="mt-4 rounded-xl bg-cream p-3.5 text-sm leading-relaxed text-charcoal/85">{selectedApp.businessDescription}</p>}
            <div className="mt-4">
              <p className="flex items-center gap-2 text-sm font-medium text-charcoal"><FileText className="size-4 text-brand-700" /> NID / document</p>
              {selectedApp.nidOrDocument ? (
                <a href={selectedApp.nidOrDocument} target="_blank" rel="noreferrer" className="mt-1.5 inline-block break-all text-sm font-medium text-brand-700 underline">{selectedApp.nidOrDocument}</a>
              ) : <p className="mt-1 text-sm text-muted-foreground">No document link provided.</p>}
            </div>
            {selectedApp.status === "pending" && (
              <div className="mt-6 flex gap-2">
                <Button className="flex-1" onClick={() => review.mutate({ id: selectedApp._id, status: "approved" })} disabled={review.isPending}><CheckCircle2 /> Approve seller</Button>
                <Button variant="outline" className="flex-1 text-red-700 hover:bg-red-50" onClick={() => setRejectTarget(selectedApp)}>Reject</Button>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(v) => !v && setRejectTarget(null)}
        title="Reject this application?"
        description={`"${rejectTarget?.businessName}" will stay a buyer and be notified of the decision.`}
        confirmLabel="Reject application"
        busy={review.isPending}
        onConfirm={() => rejectTarget && review.mutate({ id: rejectTarget._id, status: "rejected" })}
      />
      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(v) => !v && setBanTarget(null)}
        title={banTarget?.isBanned ? "Reinstate seller?" : "Suspend this seller?"}
        description={banTarget?.isBanned ? `${banTarget.name} will be able to use seller features again.` : `${banTarget?.name} will be blocked from protected operations. Existing orders remain in history.`}
        confirmLabel={banTarget?.isBanned ? "Reinstate" : "Suspend seller"}
        destructive={!banTarget?.isBanned}
        busy={banSeller.isPending}
        onConfirm={() => banTarget && banSeller.mutate({ id: banTarget._id, isBanned: !banTarget.isBanned })}
      />
      <p className={cn("sr-only")}>Seller management</p>
    </div>
  );
}
