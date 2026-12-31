"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, ImagePlus, Loader2, ShieldCheck, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { refreshToken, signUp } from "@/lib/auth-client";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Field } from "@/components/ui/misc";
import { Logo } from "@/components/brand";
import { cn } from "@/lib/utils";

const passwordRule = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password needs at least one uppercase letter")
  .regex(/[a-z]/, "Password needs at least one lowercase letter");

const schema = z.object({
  name: z.string().min(2, "Please enter your full name").max(100),
  email: z.string().email("Enter a valid email address"),
  password: passwordRule,
  confirmPassword: z.string(),
  profileImage: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
  role: z.enum(["user", "seller"]),
  businessName: z.string().optional(),
  businessDescription: z.string().optional(),
}).refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] })
  .refine((v) => v.role !== "seller" || (v.businessName && v.businessName.trim().length >= 2), { message: "Business name is required for seller accounts", path: ["businessName"] });

type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { role: "user", profileImage: "" },
  });
  const role = watch("role");

  const onSubmit = async (values: Values) => {
    setServerError(null);
    try {
      const res = await signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: values.profileImage || undefined,
        // @ts-expect-error additional fields defined on the server
        role: values.role,
        businessName: values.businessName || undefined,
        businessDescription: values.businessDescription || undefined,
      } as any);
      if ((res as any)?.error) {
        setServerError((res as any).error.message ?? "Could not create your account. The email may already be registered.");
        return;
      }
      await refreshToken();
      await refresh();
      toast.success(values.role === "seller" ? "Account created — your seller application is pending admin review" : "Account created — welcome to Bechedaw");
      router.push(values.role === "seller" ? "/become-seller" : "/dashboard/user");
      router.refresh();
    } catch {
      setServerError("Could not create your account. Please try again.");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-14">
      <Logo />
      <Card className="mt-8 w-full p-7 shadow-lift sm:p-8">
        <h1 className="font-display text-3xl text-charcoal">Create your account</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Buy as a customer, or register as a seller and start listing after approval.</p>

        {serverError && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{serverError}</p>
        )}

        {/* Role selection */}
        <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {[
            { value: "user" as const, Icon: UserRound, title: "Buyer", text: "Shop pre-owned deals" },
            { value: "seller" as const, Icon: Store, title: "Seller", text: "List & sell products" },
          ].map(({ value, Icon, title, text }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={role === value}
              onClick={() => setValue("role", value, { shouldValidate: true })}
              className={cn(
                "rounded-2xl border-2 p-4 text-left transition",
                role === value ? "border-brand-600 bg-brand-50" : "border-neutral-200 bg-white hover:border-brand-300",
              )}
            >
              <Icon className={cn("size-6", role === value ? "text-brand-700" : "text-muted-foreground")} />
              <span className="mt-2 block font-semibold text-charcoal">{title}</span>
              <span className="block text-xs text-muted-foreground">{text}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Field label="Full name" error={errors.name?.message}>
            <Input placeholder="e.g. Arif Rahman" {...register("name")} autoComplete="name" />
          </Field>
          <Field label="Email address" error={errors.email?.message}>
            <Input type="email" placeholder="you@example.com" {...register("email")} autoComplete="email" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" error={errors.password?.message} hint="Min 6 chars, one uppercase & one lowercase.">
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} placeholder="••••••••" className="pr-11" {...register("password")} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                </button>
              </div>
            </Field>
            <Field label="Confirm password" error={errors.confirmPassword?.message}>
              <Input type={showPassword ? "text" : "password"} placeholder="Repeat password" {...register("confirmPassword")} autoComplete="new-password" />
            </Field>
          </div>
          <Field label="Profile image URL (optional)" error={errors.profileImage?.message} hint="Paste a public image link, or leave blank.">
            <div className="relative">
              <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="https://…" className="pl-10" {...register("profileImage")} />
            </div>
          </Field>

          {role === "seller" && (
            <div className="space-y-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-900"><ShieldCheck className="size-4" /> Seller details</p>
              <Field label="Business name" error={errors.businessName?.message}>
                <Input placeholder="e.g. Dhaka Deals" {...register("businessName")} />
              </Field>
              <Field label="Business description (optional)">
                <Input placeholder="What do you sell?" {...register("businessDescription")} />
              </Field>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Seller accounts start as <strong>pending</strong>. You can also complete the full application with NID from the Become a Seller page.
              </p>
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : null} {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Login</Link>
        </p>
      </Card>
    </div>
  );
}
