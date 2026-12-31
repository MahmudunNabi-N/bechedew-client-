"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, Field, PageHeader, Skeleton } from "@/components/ui/misc";
import { RatingStars } from "@/components/shared";
import { useQuery } from "@tanstack/react-query";

const schema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  profileImage: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(400).optional(),
  businessName: z.string().max(120).optional(),
  businessDescription: z.string().max(1000).optional(),
});
type Values = z.infer<typeof schema>;

export default function SellerProfilePage() {
  const { user, refresh } = useAuth();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: user
      ? {
          name: user.name,
          profileImage: user.profileImage ?? user.image ?? "",
          phone: user.phone ?? "",
          address: user.address ?? "",
          businessName: user.businessName ?? "",
          businessDescription: user.businessDescription ?? "",
        }
      : undefined,
  });

  const { data: sellerReviews } = useQuery<any>({
    queryKey: ["seller-reviews-me", user?._id],
    queryFn: () => api.get(`/api/reviews/seller/${user!._id}?limit=50`),
    enabled: Boolean(user?._id),
  });

  const mutation = useMutation({
    mutationFn: (values: Values) => api.patch("/api/users/me", values),
    onSuccess: async () => { toast.success("Business profile updated"); await refresh(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update profile"),
  });

  if (!user) return <Skeleton className="h-96" />;
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const avg = sellerReviews?.results?.length ? sellerReviews.results.reduce((s: number, r: any) => s + r.rating, 0) / sellerReviews.results.length : 0;

  return (
    <div>
      <PageHeader title="Business profile" description="This is how buyers see your shop on listing pages." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <Avatar className="mx-auto size-28">
            <AvatarImage src={user.profileImage || user.image || ""} alt={user.name} />
            <AvatarFallback className="bg-brand-700 text-3xl font-bold text-white">{initials}</AvatarFallback>
          </Avatar>
          <p className="mt-4 font-display text-2xl text-charcoal">{user.businessName || user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone="green">seller · {user.sellerStatus}</Badge>
            {user.isBanned && <Badge tone="red">suspended</Badge>}
          </div>
          {sellerReviews?.total > 0 && (
            <p className="mt-3 flex items-center justify-center gap-2 text-sm">
              <RatingStars value={avg} className="size-4" /> <span className="font-semibold">{avg.toFixed(1)}</span>
              <span className="text-muted-foreground">({sellerReviews.total} reviews)</span>
            </p>
          )}
          {user.businessDescription && <p className="mt-4 text-left text-sm leading-relaxed text-muted-foreground">{user.businessDescription}</p>}
        </Card>

        <Card className="p-6 sm:p-7 lg:col-span-2">
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field>
              <Field label="Phone" error={form.formState.errors.phone?.message}><Input placeholder="01XXX-XXXXXX" {...form.register("phone")} /></Field>
            </div>
            <Field label="Business name" error={form.formState.errors.businessName?.message}><Input placeholder="e.g. Dhaka Deals" {...form.register("businessName")} /></Field>
            <Field label="Business description" error={form.formState.errors.businessDescription?.message}>
              <Textarea rows={3} placeholder="What do you sell? Where are you based?" {...form.register("businessDescription")} />
            </Field>
            <Field label="Profile image URL" error={form.formState.errors.profileImage?.message}><Input placeholder="https://…" {...form.register("profileImage")} /></Field>
            <Field label="Address" error={form.formState.errors.address?.message}><Textarea rows={2} placeholder="Shop/house address" {...form.register("address")} /></Field>
            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" />} Save business profile
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
