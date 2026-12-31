"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Category, Listing } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, Field } from "@/components/ui/misc";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(160),
  description: z.string().min(10, "Description must be at least 10 characters").max(4000),
  price: z.coerce.number().positive("Price must be greater than 0").max(100_000_000),
  categoryId: z.string().min(1, "Select a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"]),
  location: z.string().min(2, "Enter your city/location").max(120),
  imagesText: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [images, setImages] = useState<string[]>(listing?.images ?? []);
  const [imageInput, setImageInput] = useState("");

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => api.get<Category[]>("/api/categories", false),
  });

  const form = useForm<z.input<typeof schema>, any, Values>({
    resolver: zodResolver(schema),
    values: listing
      ? {
          title: listing.title,
          description: listing.description,
          price: listing.price,
          categoryId: typeof listing.categoryId === "object" ? (listing.categoryId as any)._id : String(listing.categoryId),
          condition: listing.condition,
          location: listing.location,
          imagesText: "",
        }
      : undefined,
    defaultValues: { condition: "used" },
  });

  const addImage = () => {
    const url = imageInput.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      toast.error("Please enter a valid image URL");
      return;
    }
    if (images.length >= 8) { toast.error("Maximum 8 images"); return; }
    setImages((prev) => [...prev, url]);
    setImageInput("");
  };

  const mutation = useMutation({
    mutationFn: async (values: Values) => {
      const payload = { ...values, images };
      delete (payload as any).imagesText;
      if (listing) return api.patch(`/api/listings/${listing._id}`, payload);
      return api.post("/api/listings", payload);
    },
    onSuccess: () => {
      toast.success(listing ? "Listing updated and sent for moderation" : "Listing created and sent for moderation");
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["seller-analytics"] });
      router.push("/dashboard/seller/listings");
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not save listing"),
  });

  return (
    <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-6" noValidate>
      <Card className="space-y-4 p-6 sm:p-7">
        <Field label="Title" error={form.formState.errors.title?.message} hint="Be specific: brand, model, key specs.">
          <Input placeholder="e.g. iPhone 12 (128GB) — Battery 87%" {...form.register("title")} />
        </Field>
        <Field label="Description" error={form.formState.errors.description?.message} hint="Condition details, what's included, reason for selling, pickup/delivery options.">
          <Textarea rows={6} placeholder="Describe honestly — buyers reward accurate listings with reviews." {...form.register("description")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (BDT)" error={form.formState.errors.price?.message}>
            <Input type="number" min="1" placeholder="e.g. 25000" {...form.register("price")} />
          </Field>
          <Field label="Location" error={form.formState.errors.location?.message}>
            <Input placeholder="e.g. Dhaka" {...form.register("location")} />
          </Field>
          <Field label="Category" error={form.formState.errors.categoryId?.message}>
            <Select {...form.register("categoryId")}>
              <option value="">Select a category</option>
              {(categories ?? []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Condition" error={form.formState.errors.condition?.message}>
            <Select {...form.register("condition")}>
              <option value="new">Brand New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </Select>
          </Field>
        </div>
      </Card>

      <Card className="space-y-4 p-6 sm:p-7">
        <div>
          <p className="text-sm font-medium text-charcoal">Images <span className="font-normal text-muted-foreground">({images.length}/8)</span></p>
          <p className="mt-1 text-xs text-muted-foreground">Add public image URLs. Clear photos from different angles help items sell faster.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={imageInput} onChange={(e) => setImageInput(e.target.value)} placeholder="Paste image URL and press Add" className="pl-10" aria-label="Image URL" />
          </div>
          <Button type="button" variant="outline" onClick={addImage}>Add</Button>
        </div>
        {images.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {images.map((src, i) => (
              <li key={i} className="group relative h-20 w-20 overflow-hidden rounded-xl border border-neutral-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Listing image ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((p) => p.filter((_, x) => x !== i))}
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                  aria-label={`Remove image ${i + 1}`}
                >
                  <X className="size-3.5" />
                </button>
                {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="animate-spin" />}
          {listing ? "Save changes" : "Create listing"}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={() => router.push("/dashboard/seller/listings")}>Cancel</Button>
      </div>
      <p className="text-xs text-muted-foreground">New and edited listings go through moderation before becoming visible to buyers.</p>
    </form>
  );
}
