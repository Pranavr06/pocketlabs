"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, Moon, Settings, Sun } from "lucide-react";
import { NavbarSearch } from "./NavbarSearch";
import { FileHandoffProvider } from "@/lib/file-handoff";
import { getStoredTheme, setStoredTheme, type ThemeMode } from "@/lib/local-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const pathname = usePathname();
  const initialPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialPathRef.current === null) {
      initialPathRef.current = pathname;
    } else if (initialPathRef.current !== pathname) {
      sessionStorage.setItem("pl_in_app", "1");
    }
  }, [pathname]);

  useEffect(() => {
    const initial = getStoredTheme();
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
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
        <header className="no-print sticky top-0 z-40 border-b border-white/12 bg-[#0F5C45] text-white transition-colors duration-300 dark:bg-[#04110D]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/12 text-[#F28C28] transition-colors duration-300 group-hover:bg-white/18">
                <FlaskConical className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="text-[15px] font-semibold tracking-tight text-white">
                PocketLabs
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <NavbarSearch />

              <button
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/18 bg-white/10 text-white/90 transition-colors duration-200 hover:bg-white/16"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>

              <Link
                href="/settings"
                aria-label="Settings"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold text-[#0F5C45] transition-colors duration-200 hover:bg-[#F28C28] hover:text-[#09261D]"
              >
                <Settings className="h-3.5 w-3.5" strokeWidth={2} />
                <span className="hidden sm:inline">Settings</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-[var(--pl-border)] bg-[#093B2C] py-10 text-white dark:bg-[#04110D]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-[#F28C28]" strokeWidth={1.75} />
                  <span className="font-serif text-xl tracking-tight text-white">
                    PocketLabs
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-white/70">
                  Every file stays on your device. Zero uploads, no account required.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 text-xs text-white/75">
                <Link href="/#tools" className="hover:text-white">
                  All tools
                </Link>
                <Link href="/privacy" className="hover:text-white">
                  Privacy
                </Link>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
                <Link href="/settings" className="hover:text-white">
                  Settings
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-white/60 sm:flex-row sm:items-center">
              <span>
                &copy; {(() => {
                  const y = new Date().getFullYear();
                  return y > 2026 ? `2026-${String(y).slice(-2)}` : "2026";
                })()}{" "}
                PocketLabs &middot; Pranav R. Open-source under the MIT License.
              </span>
              <span>Contributions welcome.</span>
            </div>
          </div>
        </footer>
      </div>
    </FileHandoffProvider>
  );
}
