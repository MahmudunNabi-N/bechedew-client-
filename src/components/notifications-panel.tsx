"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { NotificationItem, Paginated } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export function NotificationsPanel({ basePath }: { basePath: string }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<Paginated<NotificationItem> & { unread?: number }>({
    queryKey: ["notifications", page],
    queryFn: () => api.get(`/api/notifications?page=${page}&limit=20`),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    queryClient.invalidateQueries({ queryKey: ["notifications-count"] });
  };

  const readOne = useMutation({
    mutationFn: (id: string) => api.patch(`/api/notifications/${id}/read`),
    onSuccess: invalidate,
  });

  const readAll = useMutation({
    mutationFn: () => api.patch("/api/notifications/read-all"),
    onSuccess: () => { toast.success("All notifications marked as read"); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update notifications"),
  });

  if (isLoading) {
    return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-neutral-200/70" />)}</div>;
  }

  const items = data?.results ?? [];
  const unread = (data as any)?.unread ?? items.filter((n) => !n.read).length;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {unread > 0 ? <span className="font-semibold text-charcoal">{unread} unread</span> : "You're all caught up"}
        </p>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={() => readAll.mutate()} disabled={readAll.isPending}>
            <CheckCheck /> Mark all read
          </Button>
        )}
      </div>

      {!items.length ? (
        <EmptyState title="No notifications" description="Order updates, payment confirmations and application decisions will appear here." />
      ) : (
        <ul className="space-y-3">
          {items.map((n) => (
            <li key={n._id}>
              <button
                onClick={() => { if (!n.read) readOne.mutate(n._id); }}
                className={cn(
                  "flex w-full items-start gap-4 rounded-2xl border p-4 text-left shadow-soft transition hover:shadow-lift sm:p-5",
                  n.read ? "border-neutral-200/80 bg-white" : "border-brand-200 bg-brand-50/70",
                )}
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", n.read ? "bg-neutral-100 text-muted-foreground" : "bg-brand-700 text-white")}>
                  {n.read ? <Bell className="size-5" /> : <BellRing className="size-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-charcoal">{n.title}</span>
                    {!n.read && <span className="rounded-full bg-lime-accent px-2 py-0.5 text-[10px] font-bold uppercase text-brand-900">New</span>}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{n.message}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{formatDate(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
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
