"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import { getToolBySlug, searchTools } from "@/lib/tools-registry";
import { getRecentSlugs } from "@/lib/local-store";
import { ToolIcon } from "./ToolIcon";

interface CommandLauncherProps {
  open: boolean;
  onClose: () => void;
}

export function CommandLauncher({ open, onClose }: CommandLauncherProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  const results = useMemo(() => searchTools(query), [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setRecentSlugs(getRecentSlugs());
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        router.push(`/tools/${results[activeIndex].slug}`);
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, results, activeIndex, router]);

  if (!open) return null;

  const recentTools = recentSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--pl-border)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--pl-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 22 PocketLab tools (e.g. ATS, PII, JSON, video, PDF)..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--pl-muted)]"
          />
          <button
            onClick={onClose}
            className="rounded-md p-1 text-[var(--pl-muted)] transition hover:bg-black/10 dark:hover:bg-white/10"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!query && recentTools.length > 0 && (
          <div className="border-b border-[var(--pl-border)] px-4 py-2.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
              <Clock className="h-3 w-3" />
              Recent
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recentTools.map((tool) => (
                <button
                  key={tool.slug}
                  onClick={() => {
                    router.push(`/tools/${tool.slug}`);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1 text-xs font-medium transition hover:border-emerald-500/40"
                >
                  <ToolIcon name={tool.icon} className="h-3 w-3 text-emerald-500" />
                  {tool.shortName}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-[var(--pl-muted)]">
              No matching tools for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((tool, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={tool.slug}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    router.push(`/tools/${tool.slug}`);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    selected
                      ? "bg-emerald-500/12"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      selected
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : "border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-[var(--pl-muted)]"
                    }`}
                  >
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{tool.name}</span>
                      <span className="rounded-full border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2 py-0.5 text-[10px] font-medium text-[var(--pl-muted)]">
                        {tool.category}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[var(--pl-muted)]">
                      {tool.description}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition ${
                      selected
                        ? "translate-x-0.5 text-emerald-500"
                        : "text-[var(--pl-muted)]/40"
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-4 py-2 text-[11px] text-[var(--pl-muted)]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-[var(--pl-border)] px-1.5 py-0.5 font-mono text-[10px]">
                ↑↓
              </kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-[var(--pl-border)] px-1.5 py-0.5 font-mono text-[10px]">
                ↵
              </kbd>{" "}
              open
            </span>
          </div>
          <span>0 bytes uploaded · 100% Local</span>
        </div>
      </div>
    </div>
  );
}
