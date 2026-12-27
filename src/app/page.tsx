import { Cpu, Lock, Zap } from "lucide-react";
import { UniversalDropzone } from "@/components/UniversalDropzone";
import { ToolGrid } from "@/components/ToolGrid";

export default function HomePage() {
  return (
    <div className="pl-grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Lock className="h-3 w-3" />
            0 bytes uploaded · 100% Local · Offline-ready
          </div>

          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Every developer &amp; student utility,{" "}
            <span className="text-emerald-600 dark:text-emerald-300">
              100% inside your browser.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--pl-muted)]">
            PocketLab runs ATS resume audits, print-ready lab record formatting, true
            PII pixel redaction, video shrinking, PDF pipelines, and dev utilities
            locally with zero server uploads.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs text-[var(--pl-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-emerald-500" />
              Instant client-side processing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-emerald-500" />
              Canvas · Web Crypto · WASM
            </span>
            <span className="inline-flex items-center gap-1.5">
              Press{" "}
              <kbd className="rounded border border-[var(--pl-border)] bg-[var(--pl-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>{" "}
              for command palette
            </span>
          </div>
        </section>

        <section className="mx-auto mt-9 max-w-3xl">
          <UniversalDropzone />
        </section>

        <ToolGrid />
      </div>
    </div>
  );
}
