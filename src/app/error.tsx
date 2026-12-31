"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[client] route error", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="font-display text-3xl text-charcoal">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        An unexpected error occurred. Please try again — if the problem continues, contact support@bechedaw.com.
      </p>
      <Button onClick={reset} className="mt-7"><RefreshCw /> Try again</Button>
    </div>
  );
}
