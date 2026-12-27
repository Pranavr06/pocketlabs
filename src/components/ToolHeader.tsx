"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pin, ShieldCheck } from "lucide-react";
import {
  getFavoriteSlugs,
  recordRecentSlug,
  toggleFavoriteSlug,
} from "@/lib/local-store";

interface ToolHeaderProps {
  slug: string;
  title: string;
  description: string;
  category: string;
}

export function ToolHeader({ slug, title, description, category }: ToolHeaderProps) {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    recordRecentSlug(slug);
    setPinned(getFavoriteSlugs().includes(slug));
  }, [slug]);

  return (
    <div className="no-print mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] transition hover:text-[var(--pl-text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All PocketLab tools
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPinned(toggleFavoriteSlug(slug).includes(slug))}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              pinned
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
            }`}
          >
            <Pin className="h-3 w-3" />
            {pinned ? "Pinned" : "Pin tool"}
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            0 bytes uploaded · 100% Local
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <span className="rounded-full border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-0.5 text-xs text-[var(--pl-muted)]">
          {category}
        </span>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-[var(--pl-muted)]">{description}</p>
    </div>
  );
}
