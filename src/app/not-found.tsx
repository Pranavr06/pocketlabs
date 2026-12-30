"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Compass, Home } from "lucide-react";

const REDIRECT_SECONDS = 30;

export default function NotFound() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.push("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  const progressPct = ((REDIRECT_SECONDS - secondsLeft) / REDIRECT_SECONDS) * 100;

  return (
    <div className="mx-auto flex min-h-[calc(100svh-12rem)] max-w-2xl items-center px-4 py-16 sm:px-6">
      <div className="w-full rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 sm:p-10">
        <span className="inline-flex items-center rounded-full bg-[#0F5C45]/10 px-3 py-1 font-mono text-xs font-semibold text-[#0F5C45] dark:bg-[#F28C28]/15 dark:text-[#F28C28]">
          Error 404
        </span>

        <h1 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
          Page not found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--pl-muted)]">
          The page or tool you&apos;re looking for doesn&apos;t exist or may
          have been moved. You will be redirected to the PocketLabs home page
          automatically.
        </p>

        {/* 30-second countdown & progress bar */}
        <div className="mt-6 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--pl-muted)]">
              Automatic redirect to home
            </span>
            <span className="font-mono font-semibold text-[#0F5C45] dark:text-[#F28C28]">
              {secondsLeft}s
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--pl-border)]">
            <div
              className="h-full rounded-full bg-[#0F5C45] transition-all duration-1000 ease-linear dark:bg-[#F28C28]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F5C45] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#093B2C] dark:bg-[#F28C28] dark:text-[#071913] dark:hover:bg-[#ffa043]"
          >
            <Home className="h-3.5 w-3.5" strokeWidth={1.75} />
            Go to Home
          </Link>

          <Link
            href="/#tools"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 text-xs font-semibold transition-colors hover:border-[#F28C28]"
          >
            <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
            Browse All Tools
          </Link>

          <Link
            href="/contact"
            className="inline-flex h-10 items-center gap-1.5 px-3 text-xs font-medium text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Report broken link
          </Link>
        </div>
      </div>
    </div>
  );
}
