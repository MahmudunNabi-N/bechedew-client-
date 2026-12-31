import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-red-50 text-red-700"><ShieldAlert className="size-8" /></span>
      <h1 className="mt-6 font-display text-3xl text-charcoal">Access denied</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        You don&apos;t have permission to view this page. If you think this is a mistake, sign in with the right account
        or contact our support team.
      </p>
      <div className="mt-7 flex gap-3">
        <Button asChild><Link href="/login">Login</Link></Button>
        <Button asChild variant="outline"><Link href="/">Go home</Link></Button>
      </div>
    </div>
  );
}
