"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pin } from "lucide-react";
import {
  getToolBySlug,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolCategory,
} from "@/lib/tools-registry";
import {
  getFavoriteSlugs,
  toggleFavoriteSlug,
} from "@/lib/local-store";
import { ToolIcon } from "./ToolIcon";

export function ToolGrid() {
  const [activeCategory, setActiveCategory] = useState<"All" | ToolCategory>("All");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavoriteSlugs());
  }, []);

  const visibleTools =
    activeCategory === "All"
      ? TOOLS
      : TOOLS.filter((tool) => tool.category === activeCategory);

  const pinnedTools = favorites
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div id="tools" className="space-y-8 pb-20">
      {pinnedTools.length > 0 && (
        <section className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0F5C45] dark:text-[#F28C28]">
            <Pin className="h-3.5 w-3.5" strokeWidth={1.75} />
            Pinned tools
          </div>
          <div className="flex flex-wrap gap-2">
            {pinnedTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-bg)] px-3 text-xs font-medium transition-colors duration-200 hover:border-[#F28C28]"
              >
                <ToolIcon name={tool.icon} className="h-4 w-4 text-[#0F5C45] dark:text-[#F28C28]" />
                {tool.shortName}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-6 flex flex-col gap-4 border-b border-[var(--pl-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">
              Explore the suite
            </h2>
            <p className="mt-1 text-sm text-[var(--pl-muted)]">
              <span className="font-mono tabular-nums">{visibleTools.length}</span>{" "}
              utilities running locally inside your browser
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TOOL_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors duration-200 ${
                    active
                      ? "bg-[#0F5C45] text-white dark:bg-[#F28C28] dark:text-[#071913]"
                      : "border border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)] hover:border-[#0F5C45]/40 hover:text-[var(--pl-text)]"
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
                className="group flex flex-col justify-between rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#0F5C45]/45 hover:bg-white dark:hover:bg-[var(--pl-surface-2)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F5C45] text-white transition-colors duration-200 group-hover:bg-[#F28C28] group-hover:text-[#09261D]"
                    >
                      <ToolIcon name={tool.icon} className="h-4.5 w-4.5" />
                    </Link>

                    <div className="flex items-center gap-2">
                      {tool.badge && (
                        <span className="rounded-full bg-[#F28C28]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45E08] dark:text-[#F28C28]">
                          {tool.badge}
                        </span>
                      )}
                      <button
                        onClick={() => setFavorites(toggleFavoriteSlug(tool.slug))}
                        aria-label={isPinned ? "Unpin tool" : "Pin tool"}
                        className={`rounded-lg p-1.5 transition-colors duration-200 ${
                          isPinned
                            ? "text-[#F28C28]"
                            : "text-[var(--pl-subtle)] opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Pin className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  <Link href={`/tools/${tool.slug}`} className="mt-5 block">
                    <h3 className="text-[16px] font-semibold tracking-tight group-hover:text-[#0F5C45] dark:group-hover:text-[#F28C28]">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--pl-muted)]">
                      {tool.description}
                    </p>
                  </Link>
                </div>

                <Link
                  href={`/tools/${tool.slug}`}
                  className="mt-5 flex items-center justify-between border-t border-[var(--pl-border)] pt-3.5 text-xs"
                >
                  <span className="font-medium text-[var(--pl-subtle)]">
                    {tool.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F5C45] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#F28C28]">
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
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
