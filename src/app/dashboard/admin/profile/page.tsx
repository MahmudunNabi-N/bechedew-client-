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

const schema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  profileImage: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(400).optional(),
});
type Values = z.infer<typeof schema>;

export default function AdminProfilePage() {
  const { user, refresh } = useAuth();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: user ? { name: user.name, profileImage: user.profileImage ?? user.image ?? "", phone: user.phone ?? "", address: user.address ?? "" } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (values: Values) => api.patch("/api/users/me", values),
    onSuccess: async () => { toast.success("Profile updated"); await refresh(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not update profile"),
  });

  if (!user) return <Skeleton className="h-96" />;
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div>
      <PageHeader title="Profile settings" description="Your administrator account." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <Avatar className="mx-auto size-28"><AvatarImage src={user.profileImage || user.image || ""} alt={user.name} /><AvatarFallback className="bg-brand-700 text-3xl font-bold text-white">{initials}</AvatarFallback></Avatar>
          <p className="mt-4 font-display text-2xl text-charcoal">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-3"><Badge tone="green">platform admin</Badge></div>
        </Card>
        <Card className="p-6 sm:p-7 lg:col-span-2">
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4" noValidate>
            <Field label="Full name" error={form.formState.errors.name?.message}><Input {...form.register("name")} /></Field>
            <Field label="Profile image URL" error={form.formState.errors.profileImage?.message}><Input placeholder="https://…" {...form.register("profileImage")} /></Field>
            <Field label="Phone" error={form.formState.errors.phone?.message}><Input placeholder="01XXX-XXXXXX" {...form.register("phone")} /></Field>
            <Field label="Address" error={form.formState.errors.address?.message}><Textarea rows={2} {...form.register("address")} /></Field>
            <Button type="submit" size="lg" disabled={mutation.isPending}>{mutation.isPending && <Loader2 className="animate-spin" />} Save changes</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
