"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Search, Trash2, X } from "lucide-react";
import { TOOLS } from "@/lib/tools-registry";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "@/lib/local-store";
import { ToolIcon } from "./ToolIcon";

function getMatchIndices(name: string, query: string): number[] | null {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const lower = name.toLowerCase();

  // Prefer contiguous substring match first
  const subIdx = lower.indexOf(q);
  if (subIdx !== -1) {
    return Array.from({ length: q.length }, (_, i) => subIdx + i);
  }

  // Fallback to ordered character-by-character subsequence match
  const indices: number[] = [];
  let qi = 0;
  for (let i = 0; i < lower.length && qi < q.length; i++) {
    if (lower[i] === q[qi]) {
      indices.push(i);
      qi++;
    }
  }
  return qi === q.length ? indices : null;
}

function HighlightedName({ name, indices }: { name: string; indices: number[] }) {
  if (indices.length === 0) return <>{name}</>;
  const set = new Set(indices);
  return (
    <>
      {Array.from(name).map((char, idx) =>
        set.has(idx) ? (
          <mark
            key={idx}
            className="rounded-[2px] bg-[#F28C28]/25 font-semibold text-[#0F5C45] dark:bg-[#F28C28]/30 dark:text-[#FFD2A1]"
          >
            {char}
          </mark>
        ) : (
          <span key={idx}>{char}</span>
        )
      )}
    </>
  );
}

export function NavbarSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const suggestions = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return TOOLS.map((tool) => {
      const indices = getMatchIndices(tool.name, q);
      if (!indices) return null;
      return { tool, indices };
    })
      .filter((item): item is { tool: (typeof TOOLS)[number]; indices: number[] } => Boolean(item))
      .sort((a, b) => a.indices[0] - b.indices[0])
      .slice(0, 8);
  }, [query]);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setExpanded(true);
        setRecentSearches(getRecentSearches());
        setTimeout(() => inputRef.current?.focus(), 20);
      } else if (e.key === "Escape" && expanded) {
        setExpanded(false);
        setQuery("");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [expanded]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function openSearch() {
    setExpanded(true);
    setRecentSearches(getRecentSearches());
    setTimeout(() => inputRef.current?.focus(), 20);
  }

  function selectTool(slug: string, saveText?: string) {
    const label = (saveText ?? query).trim();
    if (label) setRecentSearches(addRecentSearch(label));
    setExpanded(false);
    setQuery("");
    router.push(`/tools/${slug}`);
  }

  function handleClearAll() {
    clearRecentSearches();
    setRecentSearches([]);
  }

  return (
    <div ref={containerRef} className="relative flex items-center">
      {!expanded ? (
        <button
          onClick={openSearch}
          aria-label="Search tools"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/18 bg-white/10 text-white/90 transition-colors duration-200 hover:bg-white/16"
        >
          <Search className="h-4 w-4" strokeWidth={1.75} />
        </button>
      ) : (
        <div className="flex h-9 w-56 items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-3 text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-72">
          <Search className="h-3.5 w-3.5 shrink-0 text-white/80" strokeWidth={1.75} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  suggestions.length ? (prev + 1) % suggestions.length : 0
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  suggestions.length
                    ? (prev - 1 + suggestions.length) % suggestions.length
                    : 0
                );
              } else if (e.key === "Enter" && suggestions[activeIndex]) {
                e.preventDefault();
                selectTool(
                  suggestions[activeIndex].tool.slug,
                  query || suggestions[activeIndex].tool.shortName
                );
              }
            }}
            placeholder="Search tools..."
            className="w-full bg-transparent text-xs text-white placeholder-white/60 outline-none"
          />
          <button
            onClick={() => {
              setQuery("");
              setExpanded(false);
            }}
            aria-label="Close search"
            className="rounded p-0.5 text-white/70 hover:text-white"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {expanded && (
        <div className="absolute right-0 top-11 z-50 w-72 overflow-hidden rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] text-[var(--pl-text)] shadow-2xl sm:w-80">
          {!query.trim() && recentSearches.length > 0 && (
            <div className="border-b border-[var(--pl-border)] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--pl-subtle)]">
                  <Clock className="h-3 w-3" strokeWidth={1.75} />
                  Recent searches
                </span>
                <button
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--pl-muted)] transition-colors hover:text-rose-500"
                >
                  <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2 py-1 text-[11px]"
                  >
                    <button
                      onClick={() => {
                        setQuery(item);
                        inputRef.current?.focus();
                      }}
                      className="hover:text-[#0F5C45] dark:hover:text-[#F28C28]"
                    >
                      {item}
                    </button>
                    <button
                      onClick={() => setRecentSearches(removeRecentSearch(item))}
                      aria-label={`Remove ${item}`}
                      className="text-[var(--pl-subtle)] hover:text-rose-500"
                    >
                      <X className="h-2.5 w-2.5" strokeWidth={2} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {query.trim().length > 0 && (
            <div className="max-h-72 overflow-y-auto p-1.5">
              {suggestions.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs text-[var(--pl-muted)]">
                  No tool names match &ldquo;{query}&rdquo;
                </div>
              ) : (
                suggestions.map(({ tool, indices }, index) => {
                  const selected = index === activeIndex;
                  return (
                    <button
                      key={tool.slug}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectTool(tool.slug, query)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "bg-[var(--pl-surface-2)]"
                          : "hover:bg-[var(--pl-surface)]"
                      }`}
                    >
                      <ToolIcon
                        name={tool.icon}
                        className="h-3.5 w-3.5 shrink-0 text-[var(--pl-subtle)]"
                      />
                      <span className="truncate font-normal text-[var(--pl-text)]">
                        <HighlightedName name={tool.name} indices={indices} />
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {!query.trim() && recentSearches.length === 0 && (
            <div className="px-3 py-4 text-center text-xs text-[var(--pl-subtle)]">
              Type a tool name to see live matches
            </div>
          )}
        </div>
      )}
    </div>
  );
}
