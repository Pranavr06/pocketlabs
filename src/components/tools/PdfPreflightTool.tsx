"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, ScanSearch, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { formatBytes } from "@/lib/format";
import { getPdfJs } from "@/lib/pdf-client";

interface PageReport {
  page: number;
  widthMm: number;
  heightMm: number;
  inkCoveragePct: number;
  links: string[];
}

export function PdfPreflightTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<PageReport[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function inspectPdf(next: File) {
    setFile(next);
    setLoading(true);
    setError(null);
    try {
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: await next.arrayBuffer() }).promise;
      const results: PageReport[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const vp1 = page.getViewport({ scale: 1 });
        // 1 PDF point = 25.4 / 72 mm
        const widthMm = Math.round((vp1.width * 25.4) / 72);
        const heightMm = Math.round((vp1.height * 25.4) / 72);

        const annotations = await page.getAnnotations();
        const links = annotations
          .map((a) => (typeof a.url === "string" ? a.url : null))
          .filter((u): u is string => Boolean(u));

        // Sample grayscale ink coverage at low scale for speed
        const vpSample = page.getViewport({ scale: 0.4 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(vpSample.width));
        canvas.height = Math.max(1, Math.round(vpSample.height));
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vpSample }).promise;

        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let totalInk = 0;
        const pixels = canvas.width * canvas.height;
        for (let p = 0; p < data.length; p += 4) {
          const lum = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          totalInk += 1 - lum / 255;
        }
        const inkCoveragePct = Math.round((totalInk / pixels) * 1000) / 10;

        results.push({
          page: i,
          widthMm,
          heightMm,
          inkCoveragePct,
          links: Array.from(new Set(links)),
        });
      }

      setReports(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not inspect PDF.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      void inspectPdf(handed[0]);
    }
  }, [consumePendingFiles]);

  const allLinks = Array.from(new Set(reports.flatMap((r) => r.links)));
  const avgInk =
    reports.length > 0
      ? (reports.reduce((a, r) => a + r.inkCoveragePct, 0) / reports.length).toFixed(1)
      : "0";

  return (
    <div className="space-y-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center transition hover:border-emerald-500/50"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void inspectPdf(f);
          }}
        />
        {loading ? (
          <Loader2 className="mx-auto mb-2.5 h-6 w-6 animate-spin text-emerald-500" />
        ) : (
          <Upload className="mx-auto mb-2.5 h-6 w-6 text-emerald-500" />
        )}
        <p className="text-sm font-medium">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Drop a PDF to run Pre-Flight"}
        </p>
        <p className="mt-1 text-xs text-[var(--pl-muted)]">
          Checks page dimensions, clickable hyperlinks, and grayscale ink coverage.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {error}
        </div>
      )}

      {reports.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Pages" value={String(reports.length)} />
            <Stat label="Avg Ink Coverage" value={`${avgInk}%`} />
            <Stat label="Clickable Links" value={String(allLinks.length)} />
          </div>

          {allLinks.length > 0 && (
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                Extracted Hyperlinks
              </h2>
              <ul className="space-y-1 text-xs">
                {allLinks.map((url) => (
                  <li key={url} className="flex items-center gap-1.5 truncate font-mono text-emerald-500">
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{url}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
              <ScanSearch className="h-3.5 w-3.5" />
              Per-Page Ink &amp; Dimensions
            </h2>
            <div className="space-y-2">
              {reports.map((r) => (
                <div
                  key={r.page}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs"
                >
                  <span className="font-mono font-semibold">Page {r.page}</span>
                  <span className="font-mono text-[var(--pl-muted)]">
                    {r.widthMm} × {r.heightMm} mm
                  </span>
                  <span
                    className={`font-mono font-semibold ${
                      r.inkCoveragePct > 35 ? "text-amber-500" : "text-emerald-500"
                    }`}
                  >
                    Ink: {r.inkCoveragePct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
      <div className="text-xs text-[var(--pl-muted)]">{label}</div>
      <div className="mt-1 font-mono text-2xl font-semibold">{value}</div>
    </div>
  );
}
