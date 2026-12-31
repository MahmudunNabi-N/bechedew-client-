"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, Boxes, FolderTree, Heart, LayoutDashboard, ListPlus, LogOut, Menu, Package, Percent,
  Settings, ShieldCheck, Star, Store, Tag, Users, X, ReceiptText, ShoppingBag, UserRound, BadgeDollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/misc";
import { XLogo } from "@/components/brand";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface NavItem { href: string; label: string; Icon: any; badge?: string }

function navFor(role: string, sellerStatus?: string): NavItem[] {
  if (role === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview", Icon: LayoutDashboard },
      { href: "/dashboard/admin/users", label: "Manage Users", Icon: Users },
      { href: "/dashboard/admin/sellers", label: "Manage Sellers", Icon: Store },
      { href: "/dashboard/admin/listings", label: "Manage Listings", Icon: ListPlus },
      { href: "/dashboard/admin/categories", label: "Categories", Icon: FolderTree },
      { href: "/dashboard/admin/orders", label: "Orders", Icon: Package },
      { href: "/dashboard/admin/transactions", label: "Transactions", Icon: ReceiptText },
      { href: "/dashboard/admin/reviews", label: "Reviews", Icon: Star },
      { href: "/dashboard/admin/notifications", label: "Notifications", Icon: Bell },
      { href: "/dashboard/admin/profile", label: "Profile Settings", Icon: Settings },
    ];
  }
  if (role === "seller") {
    const approved = sellerStatus === "approved";
    return [
      { href: "/dashboard/seller", label: "Overview", Icon: LayoutDashboard },
      ...(approved
        ? [
            { href: "/dashboard/seller/listings", label: "My Listings", Icon: ListPlus },
            { href: "/dashboard/seller/listings/create", label: "Create Listing", Icon: Boxes },
            { href: "/dashboard/seller/sales", label: "Sales (Orders)", Icon: BadgeDollarSign },
          ]
        : [{ href: "/become-seller", label: "Seller Application", Icon: Store }]),
      { href: "/dashboard/seller/purchases", label: "My Purchases", Icon: ShoppingBag },
      { href: "/dashboard/seller/notifications", label: "Notifications", Icon: Bell },
      { href: "/dashboard/seller/profile", label: "Business Profile", Icon: Settings },
    ];
  }
  return [
    { href: "/dashboard/user", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", Icon: Package },
    { href: "/dashboard/user/wishlist", label: "Wishlist", Icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", Icon: Star },
    { href: "/dashboard/user/notifications", label: "Notifications", Icon: Bell },
    { href: "/become-seller", label: "Become a Seller", Icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", Icon: Settings },
  ];
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, sessionUser, isAuthenticated, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const requiredRole = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/seller")
      ? "seller"
      : pathname.startsWith("/dashboard/user")
        ? "user-or-seller"
        : null;

  const roleMismatch =
    Boolean(user) &&
    ((requiredRole === "admin" && user!.role !== "admin") ||
      (requiredRole === "seller" && user!.role !== "seller" && user!.role !== "admin"));

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (roleMismatch && user) {
      const own = user.role === "admin" ? "/dashboard/admin" : user.role === "seller" ? "/dashboard/seller" : "/dashboard/user";
      toast.info("Redirected to your dashboard");
      router.replace(own);
    }
  }, [loading, isAuthenticated, roleMismatch, user, pathname, router]);

  useEffect(() => setMobileOpen(false), [pathname]);

  if (loading || !isAuthenticated || roleMismatch) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-neutral-200/70" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-200/70" />)}
        </div>
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-neutral-200/70" />
      </div>
    );
  }

  const effectiveUser = user!;
  const items = navFor(effectiveUser.role, effectiveUser.sellerStatus);
  const initials = effectiveUser.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-neutral-100 px-5 py-5">
        <div className="flex items-center gap-3">
          <Avatar className="size-12">
            <AvatarImage src={effectiveUser.profileImage || effectiveUser.image || sessionUser?.image || ""} alt={effectiveUser.name} />
            <AvatarFallback className="bg-brand-700 font-bold text-white">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-semibold text-charcoal">{effectiveUser.name}</p>
            <p className="truncate text-xs text-muted-foreground">{effectiveUser.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-brand-800">
              <ShieldCheck className="size-3" />
              {effectiveUser.role === "seller" ? `Seller · ${effectiveUser.sellerStatus}` : effectiveUser.role}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin" aria-label="Dashboard">
        {items.map(({ href, label, Icon }) => {
          const active = href === "/become-seller" ? pathname === "/become-seller" : pathname === href || (href !== "/dashboard/user" && href !== "/dashboard/seller" && href !== "/dashboard/admin" && pathname.startsWith(href));
          const exactRoot = (href === "/dashboard/user" && pathname === href) || (href === "/dashboard/seller" && pathname === href) || (href === "/dashboard/admin" && pathname === href);
          return (
            <Link
              key={href + label}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active || exactRoot ? "bg-brand-700 text-white shadow-soft" : "text-charcoal/80 hover:bg-cream",
              )}
              aria-current={active || exactRoot ? "page" : undefined}
            >
              <Icon className="size-4.5 shrink-0" /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neutral-100 p-3">
        <Link href="/listings" className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-charcoal/80 hover:bg-cream">
          <Tag className="size-4.5" /> Browse marketplace
        </Link>
        <button
          onClick={async () => { await logout(); toast.success("Signed out"); router.push("/"); }}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <LogOut className="size-4.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <aside className="sticky top-24 hidden h-[calc(100dvh-7.5rem)] w-72 shrink-0 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-soft lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" />
          <aside className="absolute left-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-lift">
            <button className="absolute right-3 top-3 grid size-9 place-items-center rounded-full hover:bg-cream" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="mb-5 flex items-center gap-3 lg:hidden">
          <button className="grid size-10 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-charcoal">{effectiveUser.name}</p>
            <p className="text-xs capitalize text-muted-foreground">{effectiveUser.role}{effectiveUser.role === "seller" ? ` · ${effectiveUser.sellerStatus}` : ""} dashboard</p>
          </div>
          <span className="ml-auto"><Badge tone="lime">{effectiveUser.role}</Badge></span>
        </div>
        {children}
      </div>
    </div>
  );
}
