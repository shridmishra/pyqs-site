"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { GithubMarkIcon, StarSolidIcon } from "@/components/ui/icons";
import {
  GITHUB_REPO_API_URL,
  GITHUB_REPO_SLUG,
  GITHUB_REPO_URL,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const STARS_CACHE_KEY = "pyqs_site_github_stars_v2";
const REFETCH_COOLDOWN_MS = 4000;

function formatStarCount(count: number): string {
  if (count < 1000) return String(count);
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(count)
    .toLowerCase();
}

export interface GithubStarButtonProps {
  initialStars?: number | null;
  className?: string;
}

export function GithubStarButton({
  initialStars = null,
  className,
}: GithubStarButtonProps) {
  const [stars, setStars] = useState<number | null>(() => {
    if (typeof initialStars === "number") return initialStars;
    return null;
  });
  const lastFetchAtRef = useRef<number>(0);
  const pendingReturnRefreshRef = useRef<boolean>(false);

  const fetchLiveStars = useCallback(
    async (force = false, signal?: AbortSignal) => {
      const now = Date.now();
      if (!force && now - lastFetchAtRef.current < REFETCH_COOLDOWN_MS) {
        return;
      }
      lastFetchAtRef.current = now;

      try {
        const res = await fetch(`${GITHUB_REPO_API_URL}?_=${now}`, {
          signal,
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { stargazers_count?: unknown };
        if (typeof data.stargazers_count !== "number") return;

        const count = data.stargazers_count;
        setStars(count);
        try {
          window.sessionStorage.setItem(STARS_CACHE_KEY, String(count));
        } catch {
          // Ignore sessionStorage write errors
        }
      } catch {
        // Ignore abort or network errors and keep current value
      }
    },
    []
  );

  useEffect(() => {
    try {
      const cached = window.sessionStorage.getItem(STARS_CACHE_KEY);
      if (cached !== null) {
        const parsed = Number(cached);
        if (Number.isFinite(parsed) && parsed >= 0) {
          setStars((prev) => (prev === null ? parsed : prev));
        }
      }
    } catch {
      // Ignore sessionStorage read errors
    }

    const controller = new AbortController();
    void fetchLiveStars(true, controller.signal);

    const handleReturn = () => {
      if (document.visibilityState === "hidden") return;
      const force = pendingReturnRefreshRef.current;
      pendingReturnRefreshRef.current = false;
      void fetchLiveStars(force);
    };

    window.addEventListener("focus", handleReturn);
    document.addEventListener("visibilitychange", handleReturn);

    return () => {
      controller.abort();
      window.removeEventListener("focus", handleReturn);
      document.removeEventListener("visibilitychange", handleReturn);
    };
  }, [fetchLiveStars]);

  const displayLabel =
    stars !== null && stars >= 10 ? formatStarCount(stars) : "star";
  const ariaLabel =
    stars !== null
      ? `Star ${GITHUB_REPO_SLUG} on GitHub (${stars} ${stars === 1 ? "star" : "stars"})`
      : `Star ${GITHUB_REPO_SLUG} on GitHub`;

  return (
    <Button
      asChild
      variant="secondary"
      size="sm"
      className={cn(
        "group h-9 rounded-full px-3.5 gap-2.5 font-heading text-[13px] font-medium lowercase [&_svg]:size-auto",
        className
      )}
    >
      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onClick={() => {
          pendingReturnRefreshRef.current = true;
        }}
      >
        <GithubMarkIcon className="h-[17px] w-[17px]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="h-3.5 w-px bg-foreground/15"
        />
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <StarSolidIcon
            className="h-[14px] w-[14px] transition-transform duration-150 ease-[var(--ease-out)] group-hover:scale-110"
            aria-hidden="true"
          />
          <span>{displayLabel}</span>
        </span>
      </a>
    </Button>
  );
}
