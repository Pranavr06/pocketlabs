"use client";

import { useRef, useState } from "react";
import { PDFDocument, rgb } from "pdf-lib";
import {
  ArrowDown,
  ArrowUp,
  Download,
  EyeOff,
  Loader2,
  Plus,
  Scissors,
  Trash2,
  Upload,
} from "lucide-react";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

type TabId = "merge" | "split" | "redact";

interface RedactionBox {
  id: string;
  page: number; // 1-indexed
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

function parsePageRange(input: string, maxPages: number): number[] {
  const result = new Set<number>();
  const parts = input.split(",");
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-");
      const start = Math.max(1, parseInt(startStr.trim(), 10));
      const end = Math.min(maxPages, parseInt(endStr.trim(), 10));
      if (!Number.isNaN(start) && !Number.isNaN(end) && start <= end) {
        for (let p = start; p <= end; p++) result.add(p - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!Number.isNaN(p) && p >= 1 && p <= maxPages) result.add(p - 1);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

export function PdfStudioTool() {
  const [tab, setTab] = useState<TabId>("merge");

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-white/10 bg-[#121620] p-1">
        {(
          [
            { id: "merge", label: "Merge PDFs" },
            { id: "split", label: "Split / Extract" },
            { id: "redact", label: "Redact & Strip Metadata" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === item.id
                ? "bg-violet-500/20 text-violet-200 shadow-inner"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "merge" && <MergePanel />}
      {tab === "split" && <SplitPanel />}
      {tab === "redact" && <RedactPanel />}
    </div>
  );
}

function MergePanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const pdfs = Array.from(list).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) {
      setError("Please select PDF files.");
      return;
    }
    setError(null);
    setFiles((prev) => [...prev, ...pdfs]);
  }

  function move(index: number, delta: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleMerge() {
    if (files.length < 2) return;
    setWorking(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        "pocket-labs-merged.pdf"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121620] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        className="cursor-pointer rounded-xl border border-dashed border-white/15 bg-black/20 p-8 text-center transition hover:border-violet-400/50 hover:bg-violet-500/[0.04]"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <Upload className="mx-auto mb-2.5 h-6 w-6 text-violet-300" />
        <p className="text-sm font-medium text-zinc-100">
          Add two or more PDFs to merge in order
        </p>
        <p className="mt-1 text-xs text-zinc-500">100% client-side with pdf-lib.</p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="font-mono text-zinc-500">{idx + 1}.</span>
                <span className="truncate text-zinc-100">{file.name}</span>
                <span className="shrink-0 font-mono text-zinc-500">
                  ({formatBytes(file.size)})
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded p-1 text-zinc-400 hover:bg-white/10 disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => move(idx, 1)}
                  disabled={idx === files.length - 1}
                  className="rounded p-1 text-zinc-400 hover:bg-white/10 disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-rose-300"
                  aria-label="Remove file"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      <button
        disabled={files.length < 2 || working}
        onClick={() => void handleMerge()}
        className="inline-flex items-center gap-2 rounded-xl bg-violet-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {working ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        Merge &amp; Download PDF
      </button>
    </div>
  );
}

function SplitPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState("1-1");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPdf(next: File) {
    setError(null);
    setFile(next);
    try {
      const bytes = await next.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${count}` : "1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read PDF.");
    }
  }

  async function handleExtract() {
    if (!file || pageCount === 0) return;
    const indices = parsePageRange(rangeInput, pageCount);
    if (indices.length === 0) {
      setError(`Enter a valid page range between 1 and ${pageCount} (e.g. 1-3, 5).`);
      return;
    }

    setWorking(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, indices);
      pages.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-extracted.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract pages.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121620] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-white/15 bg-black/20 p-8 text-center transition hover:border-violet-400/50 hover:bg-violet-500/[0.04]"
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
        <Scissors className="mx-auto mb-2.5 h-6 w-6 text-violet-300" />
        <p className="text-sm font-medium text-zinc-100">
          {file ? `${file.name} (${pageCount} pages)` : "Select a PDF to split or extract pages"}
        </p>
      </div>

      {file && (
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs text-zinc-300">
              Page ranges to extract (e.g. <code className="font-mono">1-3, 5</code>)
            </span>
            <input
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-sm text-zinc-100 outline-none focus:border-violet-400/50"
            />
          </label>
          <button
            disabled={working}
            onClick={() => void handleExtract()}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-violet-300 disabled:opacity-40"
          >
            {working ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Extract &amp; Download PDF
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}
    </div>
  );
}

function RedactPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [stripMeta, setStripMeta] = useState(true);
  const [boxes, setBoxes] = useState<RedactionBox[]>([
    { id: "box-1", page: 1, xPct: 8, yPct: 12, wPct: 38, hPct: 6 },
  ]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPdf(next: File) {
    setError(null);
    setFile(next);
    try {
      const doc = await PDFDocument.load(await next.arrayBuffer());
      setPageCount(doc.getPageCount());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read PDF.");
    }
  }

  function updateBox(id: string, patch: Partial<RedactionBox>) {
    setBoxes((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  async function applyRedaction() {
    if (!file) return;
    setWorking(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const pages = doc.getPages();

      for (const box of boxes) {
        const pageIndex = box.page - 1;
        if (pageIndex < 0 || pageIndex >= pages.length) continue;
        const page = pages[pageIndex];
        const { width, height } = page.getSize();
        const rectW = (box.wPct / 100) * width;
        const rectH = (box.hPct / 100) * height;
        const rectX = (box.xPct / 100) * width;
        // Convert top-down UI percentage to PDF bottom-up coordinates
        const rectY = height - (box.yPct / 100) * height - rectH;

        page.drawRectangle({
          x: rectX,
          y: rectY,
          width: rectW,
          height: rectH,
          color: rgb(0, 0, 0),
        });
      }

      if (stripMeta) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
        doc.setProducer("");
      }

      const out = await doc.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-redacted.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply redaction.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121620] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-white/15 bg-black/20 p-6 text-center transition hover:border-violet-400/50 hover:bg-violet-500/[0.04]"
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
        <EyeOff className="mx-auto mb-2 h-6 w-6 text-violet-300" />
        <p className="text-sm font-medium text-zinc-100">
          {file ? `${file.name} (${pageCount} pages)` : "Select a PDF to redact & scrub metadata"}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Draws opaque blackout rectangles and optionally strips document metadata.
        </p>
      </div>

      <label className="flex items-center gap-2.5 text-xs text-zinc-300">
        <input
          type="checkbox"
          checked={stripMeta}
          onChange={(e) => setStripMeta(e.target.checked)}
          className="rounded accent-violet-400"
        />
        Strip PDF metadata (Title, Author, Subject, Keywords, Creator, Producer)
      </label>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Blackout Boxes (% from top-left)
          </span>
          <button
            onClick={() =>
              setBoxes((prev) => [
                ...prev,
                {
                  id: `box-${Date.now()}`,
                  page: 1,
                  xPct: 10,
                  yPct: 25,
                  wPct: 30,
                  hPct: 6,
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" />
            Add box
          </button>
        </div>

        {boxes.map((box) => (
          <div
            key={box.id}
            className="grid grid-cols-6 items-end gap-2 rounded-lg border border-white/10 bg-black/25 p-3 text-xs"
          >
            <NumInput label="Page" value={box.page} min={1} max={Math.max(1, pageCount)} onChange={(v) => updateBox(box.id, { page: v })} />
            <NumInput label="X %" value={box.xPct} min={0} max={100} onChange={(v) => updateBox(box.id, { xPct: v })} />
            <NumInput label="Y %" value={box.yPct} min={0} max={100} onChange={(v) => updateBox(box.id, { yPct: v })} />
            <NumInput label="W %" value={box.wPct} min={1} max={100} onChange={(v) => updateBox(box.id, { wPct: v })} />
            <NumInput label="H %" value={box.hPct} min={1} max={100} onChange={(v) => updateBox(box.id, { hPct: v })} />
            <button
              onClick={() => setBoxes((prev) => prev.filter((b) => b.id !== box.id))}
              className="flex h-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:bg-white/10 hover:text-rose-300"
              aria-label="Remove box"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      <button
        disabled={!file || working}
        onClick={() => void applyRedaction()}
        className="inline-flex items-center gap-2 rounded-xl bg-violet-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {working ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        Apply Redaction &amp; Download
      </button>
    </div>
  );
}

function NumInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] text-zinc-500">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-full rounded-lg border border-white/10 bg-black/40 px-2 font-mono text-xs text-zinc-100 outline-none focus:border-violet-400/50"
      />
    </label>
  );
}
