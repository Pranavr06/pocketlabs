"use client";

import { useEffect, useMemo, useState } from "react";
import { useFileHandoff } from "@/lib/file-handoff";

export function JsonDiffTool() {
  const { consumePendingFiles } = useFileHandoff();
  const [left, setLeft] = useState('{\n  "app": "PocketLabs",\n  "local": true,\n  "version": 1\n}');
  const [right, setRight] = useState('{\n  "app": "PocketLabs",\n  "local": true,\n  "version": 2,\n  "offline": true\n}');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0]) {
      void handed[0].text().then((txt) => setLeft(txt));
    }
  }, [consumePendingFiles]);

  function formatBoth(minify: boolean) {
    try {
      const a = JSON.parse(left);
      setLeft(JSON.stringify(a, null, minify ? 0 : 2));
      if (right.trim()) {
        const b = JSON.parse(right);
        setRight(JSON.stringify(b, null, minify ? 0 : 2));
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  }

  const diffLines = useMemo(() => {
    const lLines = left.split("\n");
    const rLines = right.split("\n");
    const max = Math.max(lLines.length, rLines.length);
    const out: { idx: number; l: string; r: string; changed: boolean }[] = [];
    for (let i = 0; i < max; i++) {
      const l = lLines[i] ?? "";
      const r = rLines[i] ?? "";
      out.push({ idx: i + 1, l, r, changed: l !== r });
    }
    return out;
  }, [left, right]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => formatBoth(false)}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950"
        >
          Format &amp; Validate
        </button>
        <button
          onClick={() => formatBoth(true)}
          className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-4 py-2 text-xs font-medium"
        >
          Minify
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          JSON Error: {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          value={left}
          onChange={(e) => setLeft(e.target.value)}
          rows={11}
          placeholder="Left JSON"
          className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3 font-mono text-xs outline-none focus:border-emerald-500/50"
        />
        <textarea
          value={right}
          onChange={(e) => setRight(e.target.value)}
          rows={11}
          placeholder="Right JSON (for diff)"
          className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3 font-mono text-xs outline-none focus:border-emerald-500/50"
        />
      </div>

      <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
          Line Diff
        </h2>
        <div className="max-h-64 overflow-auto font-mono text-xs">
          {diffLines.map((row) => (
            <div
              key={row.idx}
              className={`grid grid-cols-12 gap-2 border-b border-[var(--pl-border)]/40 px-2 py-1 ${
                row.changed ? "bg-amber-500/10" : ""
              }`}
            >
              <span className="col-span-1 text-[var(--pl-muted)]">{row.idx}</span>
              <span className="col-span-5 truncate">{row.l}</span>
              <span className="col-span-6 truncate text-emerald-500">{row.r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
