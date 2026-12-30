"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDownUp, Download, Loader2, Trash2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

function parseRange(input: string, maxPages: number): Set<number> {
  const result = new Set<number>();
  for (const raw of input.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes("-")) {
      const [s, e] = part.split("-").map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(s) && !Number.isNaN(e)) {
        for (let p = Math.max(1, s); p <= Math.min(maxPages, e); p++) result.add(p - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= maxPages) result.add(p - 1);
    }
  }
  return result;
}

export function PdfOrganizerTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [removeRange, setRemoveRange] = useState("2");
  const [working, setWorking] = useState(false);

  async function loadPdf(f: File) {
    setFile(f);
    const doc = await PDFDocument.load(await f.arrayBuffer());
    setPageCount(doc.getPageCount());
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      void loadPdf(handed[0]);
    }
  }, [consumePendingFiles]);

  async function exportIndices(indices: number[], suffix: string) {
    if (!file || indices.length === 0) return;
    setWorking(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-${suffix}.pdf`
      );
    } finally {
      setWorking(false);
    }
  }

  const all = Array.from({ length: pageCount }, (_, i) => i);

  return (
    <div className="space-y-5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-bg)] p-8 text-center transition-colors duration-150 hover:bg-[var(--pl-surface-2)]/60"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadPdf(f);
          }}
        />
        <Upload className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
        <p className="text-sm font-medium">
          {file
            ? `${file.name} (${pageCount} pages · ${formatBytes(file.size)})`
            : "Select a PDF to reorder, reverse, or filter pages"}
        </p>
      </div>

      {file && pageCount > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-4">
            <h2 className="text-sm font-medium">Quick page actions</h2>
            <div className="flex flex-wrap gap-2">
              <button
                disabled={working}
                onClick={() => void exportIndices([...all].reverse(), "reversed")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-3 text-xs font-medium text-[var(--pl-accent-fg)]"
              >
                {working ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowDownUp className="h-3.5 w-3.5" strokeWidth={1.5} />}
                Reverse pages
              </button>
              <button
                disabled={working}
                onClick={() =>
                  void exportIndices(
                    all.filter((i) => (i + 1) % 2 === 1),
                    "odd-pages"
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 text-xs font-medium"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Extract odd pages
              </button>
              <button
                disabled={working || pageCount < 2}
                onClick={() =>
                  void exportIndices(
                    all.filter((i) => (i + 1) % 2 === 0),
                    "even-pages"
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 text-xs font-medium disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Extract even pages
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-4">
            <h2 className="text-sm font-medium">Remove pages by range</h2>
            <div className="flex flex-wrap gap-2">
              <input
                value={removeRange}
                onChange={(e) => setRemoveRange(e.target.value)}
                placeholder="e.g. 2, 4-5"
                className="h-9 flex-1 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 font-mono text-xs outline-none"
              />
              <button
                disabled={working}
                onClick={() => {
                  const toDrop = parseRange(removeRange, pageCount);
                  const keep = all.filter((i) => !toDrop.has(i));
                  void exportIndices(keep, "trimmed");
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 text-xs font-medium"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Remove &amp; export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
