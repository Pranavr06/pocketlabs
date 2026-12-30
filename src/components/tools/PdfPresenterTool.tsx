"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { renderPdfPageToCanvas } from "@/lib/pdf-client";

export function PdfPresenterTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHolderRef = useRef<HTMLDivElement>(null);
  const { consumePendingFiles } = useFileHandoff();

  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);

  async function loadPdf(f: File) {
    setFile(f);
    setPage(1);
    const res = await renderPdfPageToCanvas(f, 1, 1.8);
    setNumPages(res.numPages);
    if (canvasHolderRef.current) {
      canvasHolderRef.current.innerHTML = "";
      res.canvas.className = "max-h-[82vh] max-w-full rounded shadow-lg";
      canvasHolderRef.current.appendChild(res.canvas);
    }
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      void loadPdf(handed[0]);
    }
  }, [consumePendingFiles]);

  useEffect(() => {
    if (!file || numPages === 0) return;
    let active = true;
    void renderPdfPageToCanvas(file, page, 1.8).then((res) => {
      if (!active || !canvasHolderRef.current) return;
      canvasHolderRef.current.innerHTML = "";
      res.canvas.className = "max-h-[82vh] max-w-full rounded shadow-lg";
      canvasHolderRef.current.appendChild(res.canvas);
    });
    return () => {
      active = false;
    };
  }, [file, page, numPages]);

  useEffect(() => {
    if (!file) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        setPage((p) => Math.min(numPages, p + 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setPage((p) => Math.max(1, p - 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [file, numPages]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <button
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 text-xs font-medium"
        >
          <Upload className="h-4 w-4 text-[var(--pl-muted)]" strokeWidth={1.5} />
          {file ? file.name : "Open slides PDF"}
        </button>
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

        {file && (
          <div className="flex items-center gap-2 text-xs">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--pl-border)] disabled:opacity-40"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <span className="min-w-[72px] text-center font-mono tabular-nums">
              {page} / {numPages}
            </span>
            <button
              disabled={page >= numPages}
              onClick={() => setPage((p) => Math.min(numPages, p + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--pl-border)] disabled:opacity-40"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              onClick={() => void stageRef.current?.requestFullscreen?.()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-3 font-medium text-[var(--pl-accent-fg)]"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Present
            </button>
          </div>
        )}
      </div>

      <div
        ref={stageRef}
        className="flex min-h-[420px] items-center justify-center rounded-xl border border-[var(--pl-border)] bg-zinc-950 p-4"
      >
        {file ? (
          <div ref={canvasHolderRef} className="flex items-center justify-center" />
        ) : (
          <p className="text-sm text-zinc-400">
            Load any Keynote, PowerPoint, or Google Slides PDF and use ← / → arrows to present
          </p>
        )}
      </div>
    </div>
  );
}
