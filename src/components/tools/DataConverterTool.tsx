"use client";

import { useEffect, useState } from "react";
import { dump as yamlDump, load as yamlLoad } from "js-yaml";
import { Download } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob } from "@/lib/format";

type DataFmt = "json" | "csv" | "yaml";

function csvToObjects(csv: string): Record<string, string>[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = (vals[i] ?? "").trim();
    });
    return obj;
  });
}

function objectsToCsv(rows: Record<string, unknown>[]): string {
  if (!Array.isArray(rows) || rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const body = rows.map((r) => headers.map((h) => String(r[h] ?? "")).join(","));
  return [headers.join(","), ...body].join("\n");
}

export function DataConverterTool() {
  const { consumePendingFiles } = useFileHandoff();
  const [fromFmt, setFromFmt] = useState<DataFmt>("json");
  const [toFmt, setToFmt] = useState<DataFmt>("yaml");
  const [input, setInput] = useState(
    '[\n  { "tool": "PocketLabs", "local": true },\n  { "tool": "ATS X-Ray", "local": true }\n]'
  );

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0]) {
      const name = handed[0].name.toLowerCase();
      if (name.endsWith(".csv")) setFromFmt("csv");
      else if (name.endsWith(".yaml") || name.endsWith(".yml")) setFromFmt("yaml");
      else setFromFmt("json");
      void handed[0].text().then(setInput);
    }
  }, [consumePendingFiles]);

  const { output, error } = (() => {
    try {
      let data: unknown;
      if (fromFmt === "json") data = JSON.parse(input);
      else if (fromFmt === "yaml") data = yamlLoad(input);
      else data = csvToObjects(input);

      if (toFmt === "json") return { output: JSON.stringify(data, null, 2), error: null };
      if (toFmt === "yaml") return { output: yamlDump(data), error: null };
      if (!Array.isArray(data)) {
        return { output: "", error: "CSV export requires an array of objects." };
      }
      return { output: objectsToCsv(data as Record<string, unknown>[]), error: null };
    } catch (err) {
      return { output: "", error: err instanceof Error ? err.message : "Parse error" };
    }
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <select
            value={fromFmt}
            onChange={(e) => setFromFmt(e.target.value as DataFmt)}
            className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-2 font-semibold uppercase"
          >
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
            <option value="yaml">YAML</option>
          </select>
          <span>→</span>
          <select
            value={toFmt}
            onChange={(e) => setToFmt(e.target.value as DataFmt)}
            className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-2 font-semibold uppercase"
          >
            <option value="yaml">YAML</option>
            <option value="json">JSON</option>
            <option value="csv">CSV</option>
          </select>
        </div>

        <button
          disabled={!output}
          onClick={() =>
            downloadBlob(new Blob([output], { type: "text/plain" }), `converted.${toFmt}`)
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Download .{toFmt}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={12}
          className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5 font-mono text-xs outline-none"
        />
        <textarea
          readOnly
          value={output}
          rows={12}
          className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-3.5 font-mono text-xs outline-none"
        />
      </div>
    </div>
  );
}
