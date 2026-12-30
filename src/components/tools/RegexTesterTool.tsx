"use client";

import { useMemo, useState } from "react";

export function RegexTesterTool() {
  const [pattern, setPattern] = useState("\\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}\\b");
  const [flags, setFlags] = useState("gi");
  const [sample, setSample] = useState(
    "Contact dev@pocketlabs.local or support@example.org for offline builds."
  );

  const result = useMemo(() => {
    try {
      const safeFlags = flags.includes("g") ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const segments: { text: string; match: boolean }[] = [];
      let lastIndex = 0;
      let count = 0;

      for (const m of sample.matchAll(re)) {
        const idx = m.index ?? 0;
        if (idx > lastIndex) {
          segments.push({ text: sample.slice(lastIndex, idx), match: false });
        }
        segments.push({ text: m[0], match: true });
        lastIndex = idx + m[0].length;
        count++;
        if (m[0].length === 0) break;
      }
      if (lastIndex < sample.length) {
        segments.push({ text: sample.slice(lastIndex), match: false });
      }
      return { segments, count, error: null };
    } catch (err) {
      return {
        segments: [{ text: sample, match: false }],
        count: 0,
        error: err instanceof Error ? err.message : "Invalid regex",
      };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-12">
        <input
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="Regular expression..."
          className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500/50 sm:col-span-9"
        />
        <input
          value={flags}
          onChange={(e) => setFlags(e.target.value)}
          placeholder="Flags (gi)"
          className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500/50 sm:col-span-3"
        />
      </div>

      {result.error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {result.error}
        </div>
      )}

      <textarea
        value={sample}
        onChange={(e) => setSample(e.target.value)}
        rows={6}
        className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5 font-mono text-xs outline-none focus:border-emerald-500/50"
      />

      <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-[var(--pl-muted)]">
          <span className="font-semibold uppercase tracking-wider">Live Matches</span>
          <span className="font-mono text-emerald-500">{result.count} match(es)</span>
        </div>
        <div className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
          {result.segments.map((seg, i) =>
            seg.match ? (
              <mark
                key={i}
                className="rounded bg-emerald-500/30 px-0.5 text-emerald-950 dark:text-emerald-100"
              >
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
