"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const CHUNK_RELOAD_KEY = "pyqs_chunk_reload_at";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error?.name === "ChunkLoadError" ||
    /loading chunk/i.test(error?.message || "") ||
    /failed to fetch dynamically imported module/i.test(error?.message || "");

  useEffect(() => {
    if (!isChunkError || typeof window === "undefined") return;
    try {
      const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || "0");
      const now = Date.now();
      // Guard against infinite reload loops: allow one auto-reload per 15s window.
      if (!last || now - last > 15000) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  }, [isChunkError]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-[440px] rounded-2xl border border-border bg-card p-6 sm:p-8 text-center shadow-sm space-y-4">
        <div className="space-y-1.5">
          <h1 className="font-heading text-xl font-bold lowercase text-foreground">
            {isChunkError ? "updating workspace assets" : "something went wrong"}
          </h1>
          <p className="text-sm lowercase text-muted-foreground">
            {isChunkError
              ? "a stale page chunk failed to load. reload once to fetch the latest bundle."
              : error?.message || "an unexpected error occurred while rendering this view."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Button
            type="button"
            variant="blue"
            size="sm"
            onClick={() => window.location.reload()}
            className="h-9 rounded-full px-4 font-heading text-xs font-semibold lowercase"
          >
            reload page
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => reset()}
            className="h-9 rounded-full px-4 font-heading text-xs font-medium lowercase"
          >
            try again
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-9 rounded-full px-4 font-heading text-xs font-medium lowercase"
          >
            <Link href="/">back home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
