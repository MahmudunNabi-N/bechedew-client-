"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Loader2, Lock, Truck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, Field, Skeleton } from "@/components/ui/misc";

const schema = z.object({
  fullName: z.string().min(2, "Please enter the receiver's name"),
  phone: z.string().min(6, "Enter a valid phone number").max(30),
  address: z.string().min(5, "Enter a full delivery address").max(400),
  city: z.string().min(2, "Enter your city").max(80),
  notes: z.string().max(500).optional().default(""),
});
type Values = z.infer<typeof schema>;

function CheckoutForm() {
  const router = useRouter();
  const params = useSearchParams();
  const listingId = params.get("listingId") ?? "";
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [paying, setPaying] = useState(false);

  const { data: listing, isLoading, error } = useQuery<Listing>({
    queryKey: ["listing-checkout", listingId],
    queryFn: () => api.get<Listing>(`/api/listings/${listingId}`, false).then((d: any) => d.listing ?? d),
    enabled: Boolean(listingId),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<z.input<typeof schema>, any, Values>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", address: "", city: "Dhaka", notes: "" },
  });

  const orderMutation = useMutation({
    mutationFn: async (values: Values) => {
      const order = await api.post<any>("/api/orders", { listingId, shippingAddress: values });
      const payment = await api.post<{ checkoutUrl: string; sessionId: string; testMode?: boolean }>(`/api/orders/${order._id}/pay`);
      return { order, payment };
    },
    onSuccess: ({ payment }) => {
      setPaying(false);
      if (payment.testMode) toast.info("Stripe test mode — use card 4242 4242 4242 4242. No real money moves.");
      // Redirect to the hosted Stripe Checkout page.
      window.location.href = payment.checkoutUrl;
    },
    onError: (e: any) => {
      setPaying(false);
      toast.error(e?.message ?? "Could not start checkout. Please try again.");
    },
  });

  if (!listingId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Missing item</h1>
        <p className="mt-2 text-sm text-muted-foreground">Open a listing and click Buy Now to check out.</p>
        <Button asChild className="mt-6"><Link href="/listings">Browse listings</Link></Button>
      </div>
    );
  }

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Login required</h1>
        <p className="mt-2 text-sm text-muted-foreground">You need an account to place an order.</p>
        <Button asChild className="mt-6"><Link href={`/login?redirect=${encodeURIComponent(`/checkout?listingId=${listingId}`)}`}>Login to continue</Link></Button>
      </div>
    );
  }

  if (isLoading) return <div className="mx-auto max-w-5xl px-4 py-12"><Skeleton className="h-[420px]" /></div>;
  if (error || !listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Item unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">This listing is no longer available for purchase.</p>
        <Button asChild className="mt-6"><Link href="/listings">Browse listings</Link></Button>
      </div>
    );
  }

  const onSubmit = (values: Values) => {
    if (paying || orderMutation.isPending) return; // prevent duplicate submissions
    setPaying(true);
    orderMutation.mutate(values);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl text-charcoal sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-muted-foreground">Confirm delivery details — you will then pay securely via Stripe Checkout. The order confirms only after Stripe&apos;s webhook is verified on our server.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 lg:col-span-3" noValidate>
          <Card className="p-6 sm:p-7">
            <h2 className="flex items-center gap-2 font-semibold text-charcoal"><Truck className="size-5 text-brand-700" /> Delivery information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Receiver name" error={errors.fullName?.message}>
                <Input placeholder="Full name" defaultValue={user?.name ?? ""} {...register("fullName")} />
              </Field>
              <Field label="Phone number" error={errors.phone?.message} hint="Seller may call for delivery.">
                <Input placeholder="01XXX-XXXXXX" defaultValue={user?.phone ?? ""} {...register("phone")} />
              </Field>
              <Field label="City" error={errors.city?.message}>
                <Input placeholder="Dhaka" {...register("city")} />
              </Field>
              <Field label="Delivery notes (optional)">
                <Input placeholder="Landmark, building, etc." {...register("notes")} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Full address" error={errors.address?.message}>
                  <Textarea rows={3} placeholder="House, road, area…" defaultValue={user?.address ?? ""} {...register("address")} />
                </Field>
              </div>
            </div>
          </Card>

          <Card className="border-brand-200 bg-brand-50/60 p-6">
            <p className="flex items-center gap-2 text-sm font-medium text-brand-900"><Lock className="size-4" /> Secure Stripe Checkout</p>
            <p className="mt-1.5 text-sm leading-relaxed text-brand-900/75">
              You will be redirected to Stripe&apos;s hosted checkout to pay by card. Bechedaw confirms your order
              only after Stripe&apos;s signed webhook is verified on our server — never from the browser redirect alone.
              In test mode, use card <span className="font-mono font-semibold">4242 4242 4242 4242</span> with any future date and CVC.
            </p>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={paying || orderMutation.isPending}>
            {(paying || orderMutation.isPending) ? <Loader2 className="animate-spin" /> : <CreditCard />}
            {paying ? "Creating order & redirecting…" : `Pay ${formatBDT(listing.price)} with Stripe`}
          </Button>
        </form>

        <aside className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="relative aspect-[16/9] bg-neutral-100">
              <Image src={listing.images?.[0] ?? ""} alt={listing.title} fill sizes="400px" className="object-cover" />
            </div>
            <div className="p-5">
              <Badge tone="lime">{listing.condition}</Badge>
              <p className="mt-2.5 font-semibold leading-snug text-charcoal">{listing.title}</p>
              <p className="text-sm text-muted-foreground">Seller: {(listing.sellerId as any)?.name ?? "Verified seller"} · {listing.location}</p>
              <dl className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Item price</dt><dd className="font-medium">{formatBDT(listing.price)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className="font-medium">Arranged by seller</dd></div>
                <div className="flex justify-between border-t border-neutral-100 pt-2 text-base"><dt className="font-semibold">Total payable</dt><dd className="font-display text-brand-800">{formatBDT(listing.price)}</dd></div>
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Price is taken from the live listing on our server at checkout — it cannot be changed in the browser.</p>
            </div>
          </Card>
          <button type="button" onClick={() => router.back()} className="mt-3 text-sm font-medium text-brand-700 hover:underline">← Continue shopping</button>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12"><Skeleton className="h-[420px]" /></div>}>
      <CheckoutForm />
    </Suspense>
  );
}
