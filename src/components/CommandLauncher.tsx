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
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--pl-border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--pl-subtle)]" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--pl-subtle)]"
          />
          <button
            onClick={onClose}
            className="rounded-md p-1 text-[var(--pl-subtle)] transition-colors duration-150 hover:bg-[var(--pl-surface-2)] hover:text-[var(--pl-text)]"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {!query && recentTools.length > 0 && (
          <div className="border-b border-[var(--pl-border)] px-4 py-2.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--pl-subtle)]">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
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
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2 text-xs font-medium transition-colors duration-150 hover:text-[var(--pl-accent)]"
                >
                  <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-[var(--pl-muted)]" />
                  {tool.shortName}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-[var(--pl-muted)]">
              No tools match &ldquo;{query}&rdquo;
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
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 ${
                    selected ? "bg-[var(--pl-surface-2)]" : "hover:bg-[var(--pl-surface-2)]/60"
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--pl-border)] bg-[var(--pl-bg)] text-[var(--pl-muted)]">
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{tool.name}</span>
                      <span className="text-xs text-[var(--pl-subtle)]">{tool.category}</span>
                    </div>
                    <p className="truncate text-xs text-[var(--pl-muted)]">
                      {tool.description}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-opacity duration-150 ${
                      selected ? "text-[var(--pl-accent)] opacity-100" : "opacity-0"
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-4 py-2 text-xs text-[var(--pl-subtle)]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-[var(--pl-border)] bg-[var(--pl-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                ↑↓
              </kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-[var(--pl-border)] bg-[var(--pl-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                ↵
              </kbd>{" "}
              open
            </span>
          </div>
          <span className="font-mono text-[11px]">Local only</span>
        </div>
      </div>
    </div>
  );
}
