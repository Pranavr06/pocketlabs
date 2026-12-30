"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun, Trash2 } from "lucide-react";
import {
  clearAllPocketLabsData,
  clearFavorites,
  clearRecentSearches,
  clearRecentSlugs,
  clearStudentExpenses,
  getFavoriteSlugs,
  getRecentSearches,
  getRecentSlugs,
  getStoredTheme,
  setStoredTheme,
  type ThemeMode,
} from "@/lib/local-store";

export default function SettingsPage() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [searchCount, setSearchCount] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [recentCount, setRecentCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  function refreshCounts() {
    setSearchCount(getRecentSearches().length);
    setFavCount(getFavoriteSlugs().length);
    setRecentCount(getRecentSlugs().length);
  }

  useEffect(() => {
    setTheme(getStoredTheme());
    refreshCounts();
  }, []);

  function applyTheme(next: ThemeMode) {
    setTheme(next);
    setStoredTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    setNotice(`Theme switched to ${next} mode.`);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Back to PocketLabs
      </Link>

      <h1 className="font-serif text-4xl tracking-tight">Settings</h1>
      <p className="mt-2 text-sm text-[var(--pl-muted)]">
        Manage appearance and local browser cache. PocketLabs stores everything strictly on your device.
      </p>

      {notice && (
        <div className="mt-5 rounded-xl border border-[#0F5C45]/25 bg-[#0F5C45]/10 px-4 py-2.5 text-xs font-medium text-[#0F5C45] dark:border-[#F28C28]/30 dark:bg-[#F28C28]/10 dark:text-[#F28C28]">
          {notice}
        </div>
      )}

      <div className="mt-8 space-y-5">
        <section className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
          <h2 className="text-sm font-semibold">Appearance</h2>
          <p className="mt-1 text-xs text-[var(--pl-muted)]">
            Choose between Emerald &amp; White light mode or Deep Forest dark mode.
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => applyTheme("light")}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors ${
                theme === "light"
                  ? "border-[#0F5C45] bg-[#0F5C45] text-white"
                  : "border-[var(--pl-border)] bg-[var(--pl-bg)]"
              }`}
            >
              <Sun className="h-4 w-4" strokeWidth={1.75} />
              Light
            </button>
            <button
              onClick={() => applyTheme("dark")}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors ${
                theme === "dark"
                  ? "border-[#F28C28] bg-[#F28C28] text-[#071913]"
                  : "border-[var(--pl-border)] bg-[var(--pl-bg)]"
              }`}
            >
              <Moon className="h-4 w-4" strokeWidth={1.75} />
              Dark
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Local cache &amp; privacy</h2>
            <span className="rounded-full border border-[#0F5C45]/25 bg-[#0F5C45]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#0F5C45] dark:border-[#F28C28]/30 dark:bg-[#F28C28]/10 dark:text-[#F28C28]">
              0 bytes uploaded
            </span>
          </div>

          <Row
            title="Recent searches"
            detail={`${searchCount} cached search term${searchCount === 1 ? "" : "s"}`}
            actionLabel="Clear"
            onAction={() => {
              clearRecentSearches();
              refreshCounts();
              setNotice("Recent searches cleared.");
            }}
          />
          <Row
            title="Pinned tools"
            detail={`${favCount} pinned tool${favCount === 1 ? "" : "s"}`}
            actionLabel="Clear"
            onAction={() => {
              clearFavorites();
              refreshCounts();
              setNotice("Pinned tools cleared.");
            }}
          />
          <Row
            title="Recent tools history"
            detail={`${recentCount} tool${recentCount === 1 ? "" : "s"} logged`}
            actionLabel="Clear"
            onAction={() => {
              clearRecentSlugs();
              refreshCounts();
              setNotice("Recent tools history cleared.");
            }}
          />
          <Row
            title="Student expense sheet"
            detail="Clears saved monthly allowance & expenses"
            actionLabel="Clear"
            onAction={() => {
              clearStudentExpenses();
              setNotice("Saved expense sheet data cleared.");
            }}
          />

          <div className="border-t border-[var(--pl-border)] pt-4">
            <button
              onClick={() => {
                clearAllPocketLabsData();
                refreshCounts();
                setNotice("All local PocketLabs data has been cleared.");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Clear all local data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Row({
  title,
  detail,
  actionLabel,
  onAction,
}: {
  title: string;
  detail: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 py-3">
      <div>
        <div className="text-xs font-semibold">{title}</div>
        <div className="text-[11px] text-[var(--pl-subtle)]">{detail}</div>
      </div>
      <button
        onClick={onAction}
        className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-1.5 text-xs font-medium hover:border-[#F28C28]"
      >
        {actionLabel}
      </button>
    </div>
  );
}
