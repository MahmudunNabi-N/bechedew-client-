"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Store } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, Field, PageHeader, Skeleton } from "@/components/ui/misc";

const schema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  profileImage: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(400).optional(),
});
type Values = z.infer<typeof schema>;

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const queryClient = useQueryClient();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: user
      ? { name: user.name, profileImage: user.profileImage ?? user.image ?? "", phone: user.phone ?? "", address: user.address ?? "" }
      : undefined,
  });

  const mutation = useMutation({
    mutationFn: (values: Values) => api.patch("/api/users/me", values),
    onSuccess: async () => {
      toast.success("Profile updated");
      await refresh();
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not update profile"),
  });

  if (!user) return <Skeleton className="h-96" />;
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div>
      <PageHeader title="Profile settings" description="Update how you appear on Bechedaw and where orders should be delivered." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <Avatar className="mx-auto size-28">
            <AvatarImage src={user.profileImage || user.image || ""} alt={user.name} />
            <AvatarFallback className="bg-brand-700 text-3xl font-bold text-white">{initials}</AvatarFallback>
          </Avatar>
          <p className="mt-4 font-display text-2xl text-charcoal">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone="green">{user.role}</Badge>
            {user.role === "seller" && <Badge tone={user.sellerStatus === "approved" ? "lime" : "amber"}>seller · {user.sellerStatus}</Badge>}
            {user.isBanned && <Badge tone="red">banned</Badge>}
          </div>
          {user.role === "user" && (
            <Button asChild variant="outline" className="mt-5 w-full"><Link href="/become-seller"><Store /> Become a seller</Link></Button>
          )}
          <dl className="mt-5 space-y-2 border-t border-neutral-100 pt-4 text-left text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Orders</dt><dd className="font-semibold">{user.stats?.totalOrders ?? 0}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Reviews given</dt><dd className="font-semibold">{user.stats?.reviewCount ?? 0}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Wishlist</dt><dd className="font-semibold">{user.stats?.wishlistCount ?? user.wishlist?.length ?? 0}</dd></div>
          </dl>
        </Card>

        <Card className="p-6 sm:p-7 lg:col-span-2">
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4" noValidate>
            <Field label="Full name" error={form.formState.errors.name?.message}>
              <Input {...form.register("name")} />
            </Field>
            <Field label="Email" hint="Email is managed by your login and cannot be changed here.">
              <Input value={user.email} disabled />
            </Field>
            <Field label="Profile image URL" error={form.formState.errors.profileImage?.message}>
              <Input placeholder="https://…" {...form.register("profileImage")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" error={form.formState.errors.phone?.message}>
                <Input placeholder="01XXX-XXXXXX" {...form.register("phone")} />
              </Field>
            </div>
            <Field label="Default delivery address" error={form.formState.errors.address?.message}>
              <Textarea rows={3} placeholder="House, road, area, city" {...form.register("address")} />
            </Field>
            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
