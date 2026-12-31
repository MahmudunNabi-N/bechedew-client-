"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PencilLine, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, Field, PageHeader, Skeleton } from "@/components/ui/misc";

const schema = z.object({
  name: z.string().min(2, "Name is required").max(80),
  description: z.string().max(500).optional().default(""),
  image: z.string().url("Enter a valid image URL").or(z.literal("")).optional().default(""),
  isActive: z.boolean().default(true),
});
type Values = z.infer<typeof schema>;

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const form = useForm<z.input<typeof schema>, any, Values>({ resolver: zodResolver(schema), defaultValues: { isActive: true } });

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["admin-categories"],
    queryFn: () => api.get<Category[]>("/api/categories"),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-categories"] });

  const save = useMutation({
    mutationFn: async (values: Values) => {
      if (editing) return api.patch(`/api/categories/${editing._id}`, values);
      return api.post("/api/categories", values);
    },
    onSuccess: () => {
      toast.success(editing ? "Category updated" : "Category created");
      setEditing(null);
      setShowForm(false);
      form.reset({ isActive: true });
      invalidate();
    },
    onError: (e: any) => toast.error(e?.message ?? "Could not save category"),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(`/api/categories/${id}`),
    onSuccess: () => { toast.success("Category deleted"); setDeleting(null); invalidate(); },
    onError: (e: any) => toast.error(e?.message ?? "Could not delete category"),
  });

  const startEdit = (c: Category) => {
    setEditing(c);
    setShowForm(true);
    form.reset({ name: c.name, description: c.description ?? "", image: c.image ?? "", isActive: c.isActive ?? true });
  };

  const startCreate = () => {
    setEditing(null);
    setShowForm(true);
    form.reset({ name: "", description: "", image: "", isActive: true });
  };

  return (
    <div>
      <PageHeader
        title="Manage categories"
        description="Categories drive search and discovery. Deletion is blocked while listings are attached."
        action={<Button onClick={startCreate}><Plus /> New category</Button>}
      />

      {showForm && (
        <Card className="mb-6 p-6">
          <h2 className="font-display text-xl text-charcoal">{editing ? "Edit category" : "New category"}</h2>
          <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="mt-4 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={form.formState.errors.name?.message}><Input placeholder="e.g. Electronics" {...form.register("name")} /></Field>
              <Field label="Image URL" error={form.formState.errors.image?.message}><Input placeholder="https://…" {...form.register("image")} /></Field>
            </div>
            <Field label="Description"><Textarea rows={3} placeholder="Short description shown to buyers" {...form.register("description")} /></Field>
            <label className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
              <input type="checkbox" className="size-4 rounded accent-brand-700" {...form.register("isActive")} /> Active (visible on the marketplace)
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : editing ? "Save changes" : "Create category"}</Button>
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !categories?.length ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">No categories yet. Create the first one above.</Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-b border-neutral-100 bg-cream/70 text-xs uppercase tracking-wide text-muted-foreground"><th className="px-5 py-3.5 font-semibold">Category</th><th className="px-5 py-3.5 font-semibold">Live listings</th><th className="px-5 py-3.5 font-semibold">Status</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id} className="border-b border-neutral-50 last:border-0 hover:bg-cream/50">
                    <td className="px-5 py-3.5"><span className="block font-medium text-charcoal">{c.name}</span><span className="block max-w-72 truncate text-xs text-muted-foreground">{c.description || "—"}</span></td>
                    <td className="px-5 py-3.5">{c.listingCount ?? 0}</td>
                    <td className="px-5 py-3.5">{c.isActive ? <Badge tone="green">active</Badge> : <Badge tone="neutral">inactive</Badge>}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => startEdit(c)}><PencilLine /> Edit</Button>
                        <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleting(c)}><Trash2 /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(v) => !v && setDeleting(null)}
        title="Delete this category?"
        description={`"${deleting?.name}" categories with attached listings cannot be deleted by the server.`}
        confirmLabel="Delete category"
        busy={del.isPending}
        onConfirm={() => deleting && del.mutate(deleting._id)}
      />
    </div>
  );
}
