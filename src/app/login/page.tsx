"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { refreshToken, signIn } from "@/lib/auth-client";
import { useAuth } from "@/components/providers";
import { dashboardHref } from "@/components/layout/navbar";
import type { AppUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Field } from "@/components/ui/misc";
import { Logo } from "@/components/brand";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type Values = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    try {
      const res = await signIn.email({ email: values.email, password: values.password });
      if (res?.error) {
        setServerError(res.error.message ?? "Invalid email or password");
        return;
      }
      await refreshToken();
      let target = params.get("redirect") ?? "";
      if (!target) {
        try {
          const me = await api.get<AppUser>("/api/users/me");
          target = dashboardHref(me.role);
        } catch {
          target = "/dashboard/user";
        }
      }
      await refresh();
      toast.success("Welcome back to Bechedaw");
      router.push(target);
      router.refresh();
    } catch {
      setServerError("Could not sign in. Please check your connection and try again.");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-14">
      <Logo />
      <Card className="mt-8 w-full p-7 shadow-lift sm:p-8">
        <h1 className="font-display text-3xl text-charcoal">Welcome back</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Login to buy, sell and track your orders.</p>

        {serverError && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{serverError}</p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Field label="Email address" error={errors.email?.message}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="email" placeholder="you@example.com" className="pl-10" {...register("email")} autoComplete="email" />
            </div>
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input type={showPassword ? "text" : "password"} placeholder="Your password" className="pl-10 pr-11" {...register("password")} autoComplete="current-password" />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-charcoal" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
              </button>
            </div>
          </Field>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : null} {isSubmitting ? "Signing in…" : "Login"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-neutral-200" />Demo accounts<span className="h-px flex-1 bg-neutral-200" /></div>
        <div className="grid gap-2 text-center text-xs text-muted-foreground">
          <p>Admin · buyer@bechedaw.com / Buyer123! · seller@bechedaw.com / Seller123!</p>
          <p>Admin account: seeded from server env (see README)</p>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Bechedaw? <Link href="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
        </p>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
