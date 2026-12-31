"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronDown, Heart, LayoutDashboard, ListPlus, LogOut, Menu, Package, Search, Settings, Store, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { Logo } from "@/components/brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function dashboardHref(role?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ["notifications-count"],
    queryFn: () => api.get("/api/notifications/unread-count"),
    enabled: isAuthenticated,
    refetchInterval: 30_000,
  });
  const unread = notifData?.unread ?? 0;

  useEffect(() => {
    setMobileOpen(false);
  }, [router]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

  const initials = (user?.name ?? "B").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const isSellerApproved = user?.role === "seller" && user?.sellerStatus === "approved";

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo className="shrink-0" />

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-charcoal/80 transition hover:bg-white hover:text-charcoal">
              {item.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 flex-1 max-w-xs items-center md:flex xl:max-w-sm" role="search">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search phones, sofas, bikes…" className="h-10 rounded-full pl-10 pr-4 bg-white" aria-label="Search listings" />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {loading ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-neutral-200/70" />
          ) : isAuthenticated && user ? (
            <>
              <button
                onClick={() => router.push(`${dashboardHref(user.role)}/notifications`)}
                className="relative grid size-10 place-items-center rounded-full border border-neutral-200 bg-white text-charcoal shadow-sm transition hover:bg-cream"
                aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              >
                <Bell className="size-4.5" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-red-700 text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>
                )}
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pl-1.5 pr-3 shadow-sm transition hover:bg-cream" aria-label="Account menu">
                    <Avatar className="size-8">
                      <AvatarImage src={user.profileImage || user.image || ""} alt={user.name} />
                      <AvatarFallback className="bg-brand-700 text-xs font-bold text-white">{initials}</AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name.split(" ")[0]}</span>
                    <ChevronDown className="size-4 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>
                    <span className="block truncate">{user.name}</span>
                    <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                    <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-brand-800">
                      {user.role === "seller" ? `Seller · ${user.sellerStatus}` : user.role}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push(dashboardHref(user.role))}>
                    <LayoutDashboard /> Dashboard
                  </DropdownMenuItem>
                  {isSellerApproved && (
                    <DropdownMenuItem onSelect={() => router.push("/dashboard/seller/listings")}>
                      <ListPlus /> My Listings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onSelect={() => router.push(dashboardHref(user.role) + "/orders")}>
                    <Package /> My Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push(dashboardHref(user.role) + "/wishlist")}>
                    <Heart /> Wishlist
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push(dashboardHref(user.role) + "/profile")}>
                    <Settings /> Profile Settings
                  </DropdownMenuItem>
                  {user.role === "user" && (
                    <DropdownMenuItem onSelect={() => router.push("/become-seller")}>
                      <Store /> Become a Seller
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="text-red-700 focus:text-red-700">
                    <LogOut /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="hidden sm:inline-flex">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}

          <button
            className="grid size-10 place-items-center rounded-full border border-neutral-200 bg-white shadow-sm lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={cn("border-t border-neutral-200/70 bg-cream lg:hidden", mobileOpen ? "block" : "hidden")}>
        <div className="space-y-4 px-4 py-4 sm:px-6">
          <form onSubmit={submitSearch} role="search">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search listings…" className="h-11 rounded-full pl-10 bg-white" aria-label="Search listings" />
            </div>
          </form>
          <nav className="grid gap-1" aria-label="Mobile">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white">
                {item.label}
              </Link>
            ))}
            {isAuthenticated && user ? (
              <>
                <Link href={dashboardHref(user.role)} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white"><LayoutDashboard className="size-4" /> Dashboard</Link>
                <Link href={`${dashboardHref(user.role)}/orders`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white"><Package className="size-4" /> My Orders</Link>
                <Link href={`${dashboardHref(user.role)}/profile`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white"><UserRound className="size-4" /> Profile Settings</Link>
                <button onClick={() => { setMobileOpen(false); void handleLogout(); }} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-white"><LogOut className="size-4" /> Logout</button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Button asChild variant="outline" className="flex-1"><Link href="/login" onClick={() => setMobileOpen(false)}>Login</Link></Button>
                <Button asChild className="flex-1"><Link href="/register" onClick={() => setMobileOpen(false)}>Register</Link></Button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
