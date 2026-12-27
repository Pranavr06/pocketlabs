"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FlaskConical, Moon, Search, ShieldCheck, Sun, Workflow } from "lucide-react";
import { CommandLauncher } from "./CommandLauncher";
import { FileHandoffProvider } from "@/lib/file-handoff";
import { getStoredTheme, setStoredTheme, type ThemeMode } from "@/lib/local-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const initial = getStoredTheme();
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLauncherOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleTheme() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setStoredTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  return (
    <FileHandoffProvider>
      <div className="min-h-screen flex flex-col">
        <header className="no-print sticky top-0 z-40 border-b border-[var(--pl-border)] bg-[var(--pl-bg)]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 transition group-hover:scale-105">
                <FlaskConical className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold tracking-tight">PocketLab</span>
                <span className="text-[11px] text-[var(--pl-muted)]">
                  0 bytes uploaded · 100% Local
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/tools/pipeline-runner"
                className="hidden items-center gap-1.5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-1.5 text-xs font-medium text-[var(--pl-muted)] transition hover:text-[var(--pl-text)] sm:inline-flex"
              >
                <Workflow className="h-3.5 w-3.5 text-emerald-500" />
                Pipelines
              </Link>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 md:flex">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>0 bytes uploaded · 100% Local</span>
              </div>

              <button
                onClick={() => setLauncherOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-1.5 text-xs text-[var(--pl-muted)] transition hover:text-[var(--pl-text)]"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Search tools...</span>
                <kbd className="rounded border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)] transition hover:text-[var(--pl-text)]"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-[var(--pl-border)] py-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--pl-muted)] sm:flex-row sm:px-6">
            <span>
              PocketLab — 100% local-first browser toolbox for developers &amp; engineering
              students.
            </span>
            <span className="font-mono text-[11px]">
              0 bytes uploaded · Offline-capable · Canvas + Web Crypto + WASM
            </span>
          </div>
        </footer>

        <CommandLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
      </div>
    </FileHandoffProvider>
  );
}
