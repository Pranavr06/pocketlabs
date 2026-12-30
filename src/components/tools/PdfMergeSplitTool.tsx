"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Loader2,
  Scissors,
  Trash2,
  Upload,
} from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

function parsePageRange(input: string, maxPages: number): number[] {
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
  return Array.from(result).sort((a, b) => a - b);
}

export function PdfMergeSplitTool() {
  const { consumePendingFiles } = useFileHandoff();
  const [tab, setTab] = useState<"merge" | "split">("merge");
  const [handedFiles, setHandedFiles] = useState<File[]>([]);

  useEffect(() => {
    const handed = consumePendingFiles().filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (handed.length > 0) {
      setHandedFiles(handed);
      setTab(handed.length > 1 ? "merge" : "split");
    }
  }, [consumePendingFiles]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-1">
        <button
          onClick={() => setTab("merge")}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === "merge"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
              : "text-[var(--pl-muted)]"
          }`}
        >
          Merge PDFs
        </button>
        <button
          onClick={() => setTab("split")}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === "split"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
              : "text-[var(--pl-muted)]"
          }`}
        >
          Split / Extract Pages
        </button>
      </div>

      {tab === "merge" ? (
        <MergePanel initialFiles={handedFiles} />
      ) : (
        <SplitPanel initialFile={handedFiles[0] ?? null} />
      )}
    </div>
  );
}

function MergePanel({ initialFiles }: { initialFiles: File[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>(initialFiles);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (initialFiles.length > 0) setFiles(initialFiles);
  }, [initialFiles]);

  function move(i: number, d: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const t = i + d;
      if (t < 0 || t >= next.length) return prev;
      [next[i], next[t]] = [next[t], next[i]];
      return next;
    });
  }

  async function merge() {
    if (files.length < 2) return;
    setWorking(true);
    try {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const doc = await PDFDocument.load(await f.arrayBuffer());
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        "pocketlabs-merged.pdf"
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)]/60 p-8 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              setFiles((p) => [...p, ...Array.from(e.target.files!)]);
            }
          }}
        />
        <Upload className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">Add PDFs to merge in order</p>
      </div>

      {files.map((f, idx) => (
        <div
          key={`${f.name}-${idx}`}
          className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs"
        >
          <span className="truncate">
            {idx + 1}. {f.name} ({formatBytes(f.size)})
          </span>
          <div className="flex items-center gap-1">
            <button onClick={() => move(idx, -1)} className="p-1">
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => move(idx, 1)} className="p-1">
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}
              className="p-1 text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}

      <button
        disabled={files.length < 2 || working}
        onClick={() => void merge()}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 disabled:opacity-40"
      >
        {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Merge &amp; Download
      </button>
    </div>
  );
}

function SplitPanel({ initialFile }: { initialFile: File | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(initialFile);
  const [pageCount, setPageCount] = useState(0);
  const [range, setRange] = useState("1");
  const [working, setWorking] = useState(false);

  async function load(f: File) {
    setFile(f);
    const doc = await PDFDocument.load(await f.arrayBuffer());
    const count = doc.getPageCount();
    setPageCount(count);
    setRange(count > 1 ? `1-${count}` : "1");
  }

  useEffect(() => {
    if (initialFile) void load(initialFile);
  }, [initialFile]);

  async function extract() {
    if (!file) return;
    const indices = parsePageRange(range, pageCount);
    if (indices.length === 0) return;
    setWorking(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, indices);
      pages.forEach((p) => outDoc.addPage(p));
      const out = await outDoc.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-split.pdf`
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)]/60 p-8 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f);
          }}
        />
        <Scissors className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">
          {file ? `${file.name} (${pageCount} pages)` : "Select a PDF to split"}
        </p>
      </div>

      {file && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs">
            <span className="mb-1 block text-[var(--pl-muted)]">Page range (e.g. 1-3, 5)</span>
            <input
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 font-mono text-xs"
            />
          </label>
          <button
            disabled={working}
            onClick={() => void extract()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-zinc-950"
          >
            <Download className="h-4 w-4" />
            Extract Pages
          </button>
        </div>
      )}
    </div>
  );
}
