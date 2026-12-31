"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";
import { dashboardHref } from "@/components/layout/navbar";

export default function DashboardIndex() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace("/login?redirect=/dashboard");
    else if (user) router.replace(dashboardHref(user.role));
  }, [loading, isAuthenticated, user, router]);

  return <div className="py-20 text-center text-sm text-muted-foreground">Loading your dashboard…</div>;
}
