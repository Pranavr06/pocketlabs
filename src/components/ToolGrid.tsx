"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, Pin } from "lucide-react";
import {
  getToolBySlug,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolCategory,
} from "@/lib/tools-registry";
import {
  getFavoriteSlugs,
  getRecentSlugs,
  toggleFavoriteSlug,
} from "@/lib/local-store";
import { ToolIcon } from "./ToolIcon";

export function ToolGrid() {
  const [activeCategory, setActiveCategory] = useState<"All" | ToolCategory>("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavoriteSlugs());
    setRecents(getRecentSlugs());
  }, []);

  const visibleTools =
    activeCategory === "All"
      ? TOOLS
      : TOOLS.filter((tool) => tool.category === activeCategory);

  const pinnedTools = favorites
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recentTools = recents
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="mt-10 space-y-10">
      {(pinnedTools.length > 0 || recentTools.length > 0) && (
        <section className="grid gap-4 md:grid-cols-2">
          {pinnedTools.length > 0 && (
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                <Pin className="h-3.5 w-3.5 text-emerald-500" />
                Pinned Favorites
              </div>
              <div className="flex flex-wrap gap-2">
                {pinnedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1.5 text-xs font-medium transition hover:border-emerald-500/40"
                  >
                    <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-emerald-500" />
                    {tool.shortName}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {recentTools.length > 0 && (
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                <Clock className="h-3.5 w-3.5 text-sky-500" />
                Recently Used
              </div>
              <div className="flex flex-wrap gap-2">
                {recentTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1.5 text-xs font-medium transition hover:border-sky-500/40"
                  >
                    <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-sky-500" />
                    {tool.shortName}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
            All Tools ({visibleTools.length})
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {TOOL_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200"
                      : "border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((tool) => {
            const isPinned = favorites.includes(tool.slug);
            return (
              <div
                key={tool.slug}
                className="group relative flex flex-col justify-between rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 transition hover:-translate-y-0.5 hover:border-emerald-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-emerald-600 dark:text-emerald-300"
                    >
                      <ToolIcon name={tool.icon} className="h-5 w-5" />
                    </Link>
                    <div className="flex items-center gap-1.5">
                      {tool.badge && (
                        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          {tool.badge}
                        </span>
                      )}
                      <button
                        onClick={() => setFavorites(toggleFavoriteSlug(tool.slug))}
                        aria-label={isPinned ? "Unpin tool" : "Pin tool"}
                        className={`rounded-lg p-1.5 transition ${
                          isPinned
                            ? "text-emerald-500"
                            : "text-[var(--pl-muted)] opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <Link href={`/tools/${tool.slug}`} className="mt-4 block">
                    <h3 className="text-base font-semibold tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-300">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--pl-muted)]">
                      {tool.description}
                    </p>
                  </Link>
                </div>

                <Link
                  href={`/tools/${tool.slug}`}
                  className="mt-4 flex items-center justify-between border-t border-[var(--pl-border)] pt-3 text-[11px] text-[var(--pl-muted)]"
                >
                  <span>{tool.category}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-300">
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
