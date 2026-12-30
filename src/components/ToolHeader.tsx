"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pin } from "lucide-react";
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
    <div className="no-print mb-8 border-b border-[var(--pl-border)] pb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] transition-colors duration-150 hover:text-[var(--pl-text)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          All tools
        </Link>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[var(--pl-subtle)]">
            {category}
          </span>
          <button
            onClick={() => setPinned(toggleFavoriteSlug(slug).includes(slug))}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 ${
              pinned
                ? "border-[var(--pl-accent)] bg-[var(--pl-surface-2)] text-[var(--pl-accent)]"
                : "border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
            }`}
          >
            <Pin className="h-3.5 w-3.5" strokeWidth={1.5} />
            {pinned ? "Pinned" : "Pin"}
          </button>
        </div>
      </div>

      <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--pl-muted)]">
        {description}
      </p>
    </div>
  );
}
