"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BadgeCheck, FileText, Loader2, Store } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { SellerApplication } from "@/lib/types";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, Field, PageHeader, Skeleton } from "@/components/ui/misc";

const schema = z.object({
  businessName: z.string().min(2, "Business name is required").max(120),
  businessDescription: z.string().max(2000).default(""),
  phone: z.string().max(30).optional().default(""),
  nidOrDocument: z.union([z.string().url("Enter a valid document/image URL").max(2000), z.literal("")]).optional(),
});
type Values = z.infer<typeof schema>;

export default function BecomeSellerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, loading } = useAuth();

  const { data: application, isLoading } = useQuery<SellerApplication | null>({
    queryKey: ["my-application"],
    queryFn: () => api.get<SellerApplication | null>("/api/sellers/my-application"),
    enabled: isAuthenticated,
  });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.input<typeof schema>, any, Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (application) {
      reset({
        businessName: application.businessName ?? "",
        businessDescription: application.businessDescription ?? "",
        phone: application.phone ?? "",
        nidOrDocument: application.nidOrDocument ?? "",
      });
    }
  }, [application, reset]);

  const applyMutation = useMutation({
    mutationFn: (values: Values) =>
      api.post("/api/sellers/apply", {
        businessName: values.businessName,
        businessDescription: values.businessDescription ?? "",
        phone: values.phone ?? "",
        nidOrDocument: values.nidOrDocument ?? "",
      }),
    onSuccess: () => {
      toast.success("Application submitted — our admin team will review it.");
      queryClient.invalidateQueries({ queryKey: ["my-application"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not submit application"),
  });

  if (loading || (isAuthenticated && isLoading)) {
    return <div className="mx-auto max-w-3xl px-4 py-14"><Skeleton className="h-96" /></div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700"><Store className="size-8" /></span>
        <h1 className="mt-5 font-display text-3xl text-charcoal">Become a Bechedaw seller</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Create a free account first, then submit your business details and NID document for review.
          Approved sellers can list products to buyers across Bangladesh.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Button asChild><Link href="/register">Create seller account</Link></Button>
          <Button asChild variant="outline"><Link href="/login">Login</Link></Button>
        </div>
      </div>
    );
  }

  const status = application?.status ?? (user?.sellerStatus === "approved" ? "approved" : user?.sellerStatus === "pending" ? "pending" : undefined);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Become a seller"
        description="Tell us about your business and upload your NID/document link. Our admins review every application — approved sellers unlock the seller dashboard."
      />

      {status === "approved" && (
        <Card className="mb-6 border-brand-200 bg-brand-50 p-6">
          <p className="flex items-center gap-2 font-semibold text-brand-900"><BadgeCheck className="size-5" /> You are an approved seller</p>
          <p className="mt-1.5 text-sm text-brand-900/80">Your seller dashboard is ready. Create your first listing today.</p>
          <Button asChild className="mt-4"><Link href="/dashboard/seller">Open seller dashboard</Link></Button>
        </Card>
      )}
      {status === "pending" && (
        <Card className="mb-6 border-amber-200 bg-amber-50 p-6">
          <p className="font-semibold text-amber-900">Application pending review</p>
          <p className="mt-1.5 text-sm text-amber-900/80">
            Submitted {application?.createdAt ? new Date(application.createdAt).toLocaleDateString("en-GB") : ""}. You will be notified here and in your dashboard once an admin reviews it. Pending sellers cannot create listings yet.
          </p>
        </Card>
      )}
      {status === "rejected" && (
        <Card className="mb-6 border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">Application rejected{application?.rejectionReason ? `: ${application.rejectionReason}` : ""}</p>
          <p className="mt-1.5 text-sm text-red-900/80">You can submit a new application below with corrected information.</p>
        </Card>
      )}

      {status !== "approved" && (
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit((v) => applyMutation.mutate(v))} className="space-y-4" noValidate>
            <Field label="Business name" error={errors.businessName?.message}>
              <Input placeholder="e.g. Dhaka Deals" {...register("businessName")} />
            </Field>
            <Field label="Business description" error={errors.businessDescription?.message} hint="What products will you sell? Where are you based?">
              <Textarea rows={4} placeholder="We sell refurbished phones and laptops from Mirpur, Dhaka…" {...register("businessDescription")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone number" error={errors.phone?.message}>
                <Input placeholder="01XXX-XXXXXX" {...register("phone")} />
              </Field>
              <Field label="NID / document URL" error={errors.nidOrDocument?.message} hint="Public link to your NID image/PDF">
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="https://…" className="pl-10" {...register("nidOrDocument")} />
                </div>
              </Field>
            </div>
            <Button type="submit" size="lg" disabled={isSubmitting || applyMutation.isPending || status === "pending"}>
              {(isSubmitting || applyMutation.isPending) && <Loader2 className="animate-spin" />}
              {status === "pending" ? "Application pending" : "Submit application"}
            </Button>
          </form>
        </Card>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already approved? <button className="font-semibold text-brand-700 hover:underline" onClick={() => router.push("/dashboard/seller")}>Go to seller dashboard</button>
      </p>
    </div>
  );
}
