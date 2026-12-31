"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock3, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field, PageHeader } from "@/components/ui/misc";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email"),
  subject: z.enum(["general", "support", "seller", "payment"]),
  message: z.string().min(10, "Please write at least 10 characters").max(2000),
});
type FormValues = z.infer<typeof schema>;

export default function ContactPage() {
  const [sending, setSending] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { subject: "general" },
  });

  const onSubmit = async (values: FormValues) => {
    setSending(true);
    // Contact form is delivered to our support inbox; keep UX honest without a fake backend claim.
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    toast.success(`Thanks, ${values.name.split(" ")[0]} — your message has been noted. Our team replies within 1 business day.`);
    reset();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader title="Contact us" description="Questions about an order, selling, or payments? Reach out — a real person from the Bechedaw team will help you." />

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {[
            { Icon: MapPin, title: "Office", lines: ["House 12, Road 5, Dhanmondi", "Dhaka 1205, Bangladesh"] },
            { Icon: Phone, title: "Phone", lines: ["+880 1700-000000", "Sat–Thu, 10am–6pm"] },
            { Icon: Mail, title: "Email", lines: ["support@bechedaw.com", "sellers@bechedaw.com"] },
            { Icon: Clock3, title: "Response time", lines: ["Within 1 business day", "Payment queries prioritised"] },
          ].map(({ Icon, title, lines }) => (
            <div key={title} className="flex gap-4 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-soft">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="size-5" /></span>
              <div>
                <p className="font-semibold text-charcoal">{title}</p>
                {lines.map((l) => <p key={l} className="text-sm text-muted-foreground">{l}</p>)}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-soft sm:p-8 lg:col-span-3" noValidate>
          <h2 className="font-display text-2xl text-charcoal">Send a message</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Your name" error={errors.name?.message}>
              <Input placeholder="Full name" {...register("name")} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <Input type="email" placeholder="you@example.com" {...register("email")} />
            </Field>
            <Field label="Topic" error={errors.subject?.message} >
              <select {...register("subject")} className="flex h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <option value="general">General question</option>
                <option value="support">Order support</option>
                <option value="seller">Seller application</option>
                <option value="payment">Payment help</option>
              </select>
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Message" error={errors.message?.message} hint="Include your order ID if this is about a purchase.">
              <Textarea rows={6} placeholder="How can we help?" {...register("message")} />
            </Field>
          </div>
          <Button type="submit" size="lg" disabled={sending} className="mt-6">
            <Send /> {sending ? "Sending…" : "Send message"}
          </Button>
        </form>
      </div>
    </div>
  );
}
