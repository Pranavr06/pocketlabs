"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  Download,
  EyeOff,
  Loader2,
  ScanText,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";
import { getPdfJs, renderPdfPageToCanvas } from "@/lib/pdf-client";

interface RedactRect {
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  mode: "blackout" | "blur";
}

export function PiiRedactorTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { consumePendingFiles } = useFileHandoff();

  const [file, setFile] = useState<File | null>(null);
  const [isPdf, setIsPdf] = useState(false);
  const [numPages, setNumPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [mode, setMode] = useState<"blackout" | "blur">("blackout");
  const [rects, setRects] = useState<RedactRect[]>([]);
  const [draft, setDraft] = useState<RedactRect | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [baseImage, setBaseImage] = useState<HTMLCanvasElement | null>(null);
  const [piiMatches, setPiiMatches] = useState<string[]>([]);
  const [working, setWorking] = useState(false);

  async function loadFile(next: File) {
    setFile(next);
    setRects([]);
    setPiiMatches([]);
    setCurrentPage(1);
    const pdf =
      next.type === "application/pdf" || next.name.toLowerCase().endsWith(".pdf");
    setIsPdf(pdf);

    if (pdf) {
      const rendered = await renderPdfPageToCanvas(next, 1, 1.5);
      setBaseImage(rendered.canvas);
      setNumPages(rendered.numPages);
    } else {
      const bitmap = await createImageBitmap(next);
      const c = document.createElement("canvas");
      c.width = bitmap.width;
      c.height = bitmap.height;
      c.getContext("2d")?.drawImage(bitmap, 0, 0);
      setBaseImage(c);
      setNumPages(1);
    }
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0]) void loadFile(handed[0]);
  }, [consumePendingFiles]);

  useEffect(() => {
    if (!file || !isPdf) return;
    void renderPdfPageToCanvas(file, currentPage, 1.5).then((res) =>
      setBaseImage(res.canvas)
    );
  }, [file, isPdf, currentPage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImage) return;
    canvas.width = baseImage.width;
    canvas.height = baseImage.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(baseImage, 0, 0);
    const pageRects = rects.filter((r) => r.page === currentPage);
    const allRects = draft ? [...pageRects, draft] : pageRects;

    for (const r of allRects) {
      const rx = r.w < 0 ? r.x + r.w : r.x;
      const ry = r.h < 0 ? r.y + r.h : r.y;
      const rw = Math.abs(r.w);
      const rh = Math.abs(r.h);
      if (rw < 2 || rh < 2) continue;

      if (r.mode === "blackout") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(rx, ry, rw, rh);
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        ctx.filter = "blur(12px)";
        ctx.drawImage(baseImage, 0, 0);
        ctx.restore();
      }
    }
  }, [baseImage, rects, draft, currentPage]);

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  async function scanPdfPii() {
    if (!file || !isPdf) return;
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const found = new Set<string>();
    const piiRegex =
      /(?:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}|(?:\b\d{1,3}\.){3}\d{1,3}\b/g;

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((it) => ("str" in it ? it.str : "")).join(" ");
      const matches = text.match(piiRegex) ?? [];
      matches.forEach((m) => found.add(m));
    }
    setPiiMatches(Array.from(found));
  }

  async function exportFlattened() {
    if (!file || !baseImage) return;
    setWorking(true);
    try {
      if (!isPdf) {
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvasRef.current!.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Export failed"))),
            "image/png"
          )
        );
        downloadBlob(blob, `${stripExtension(file.name)}-redacted.png`);
      } else {
        const outPdf = await PDFDocument.create();
        for (let p = 1; p <= numPages; p++) {
          const rendered = await renderPdfPageToCanvas(file, p, 1.5);
          const pageCanvas = rendered.canvas;
          const ctx = pageCanvas.getContext("2d")!;
          const pageRects = rects.filter((r) => r.page === p);

          for (const r of pageRects) {
            const rx = r.w < 0 ? r.x + r.w : r.x;
            const ry = r.h < 0 ? r.y + r.h : r.y;
            const rw = Math.abs(r.w);
            const rh = Math.abs(r.h);
            if (r.mode === "blackout") {
              ctx.fillStyle = "#000000";
              ctx.fillRect(rx, ry, rw, rh);
            } else {
              ctx.save();
              ctx.beginPath();
              ctx.rect(rx, ry, rw, rh);
              ctx.clip();
              ctx.filter = "blur(12px)";
              ctx.drawImage(pageCanvas, 0, 0);
              ctx.restore();
            }
          }

          const pngBytes = await new Promise<ArrayBuffer>((resolve) =>
            pageCanvas.toBlob(
              (b) => void b!.arrayBuffer().then(resolve),
              "image/png"
            )
          );
          const embedded = await outPdf.embedPng(pngBytes);
          const pdfPage = outPdf.addPage([pageCanvas.width, pageCanvas.height]);
          pdfPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: pageCanvas.width,
            height: pageCanvas.height,
          });
        }
        const bytes = await outPdf.save();
        downloadBlob(
          new Blob([bytes as BlobPart], { type: "application/pdf" }),
          `${stripExtension(file.name)}-flattened-redacted.pdf`
        );
      }
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs font-medium"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-500" />
            {file ? file.name : "Load Image or PDF"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void loadFile(f);
            }}
          />

          <div className="inline-flex rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-0.5 text-xs">
            <button
              onClick={() => setMode("blackout")}
              className={`rounded-md px-2.5 py-1 font-medium ${
                mode === "blackout" ? "bg-emerald-500 text-zinc-950" : "text-[var(--pl-muted)]"
              }`}
            >
              Blackout
            </button>
            <button
              onClick={() => setMode("blur")}
              className={`rounded-md px-2.5 py-1 font-medium ${
                mode === "blur" ? "bg-emerald-500 text-zinc-950" : "text-[var(--pl-muted)]"
              }`}
            >
              Blur
            </button>
          </div>

          {isPdf && (
            <button
              onClick={() => void scanPdfPii()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-1.5 text-xs"
            >
              <ScanText className="h-3.5 w-3.5 text-amber-500" />
              Scan PII (Regex)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={rects.length === 0}
            onClick={() => setRects((prev) => prev.slice(0, -1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--pl-border)] px-2.5 py-1.5 text-xs disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            disabled={rects.length === 0}
            onClick={() => setRects([])}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--pl-border)] px-2.5 py-1.5 text-xs disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            disabled={!baseImage || working}
            onClick={() => void exportFlattened()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
          >
            {working ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Flatten &amp; Export {isPdf ? "PDF" : "PNG"}
          </button>
        </div>
      </div>

      {piiMatches.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
          <span className="font-semibold text-amber-500">
            Detected PII strings in PDF text ({piiMatches.length}):{" "}
          </span>
          <span className="font-mono">{piiMatches.join(", ")}</span>
        </div>
      )}

      {isPdf && numPages > 1 && (
        <div className="flex items-center gap-2 text-xs">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="rounded-lg border border-[var(--pl-border)] px-2.5 py-1 disabled:opacity-40"
          >
            Prev Page
          </button>
          <span className="font-mono">
            Page {currentPage} / {numPages}
          </span>
          <button
            disabled={currentPage >= numPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="rounded-lg border border-[var(--pl-border)] px-2.5 py-1 disabled:opacity-40"
          >
            Next Page
          </button>
        </div>
      )}

      {!baseImage ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center">
          <EyeOff className="mb-3 h-8 w-8 text-[var(--pl-muted)]" />
          <p className="text-sm font-medium">
            Load an image or PDF to draw permanent blackout/blur boxes
          </p>
          <p className="mt-1 text-xs text-[var(--pl-muted)]">
            Flattens pixels so hidden text cannot be selected or recovered.
          </p>
        </div>
      ) : (
        <div className="overflow-auto rounded-2xl border border-[var(--pl-border)] bg-black/40 p-4">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              const pt = getCanvasCoords(e);
              setDragStart(pt);
              setDraft({ page: currentPage, x: pt.x, y: pt.y, w: 0, h: 0, mode });
            }}
            onPointerMove={(e) => {
              if (!dragStart) return;
              const pt = getCanvasCoords(e);
              setDraft({
                page: currentPage,
                x: dragStart.x,
                y: dragStart.y,
                w: pt.x - dragStart.x,
                h: pt.y - dragStart.y,
                mode,
              });
            }}
            onPointerUp={() => {
              if (draft && (Math.abs(draft.w) > 3 || Math.abs(draft.h) > 3)) {
                setRects((prev) => [...prev, draft]);
              }
              setDragStart(null);
              setDraft(null);
            }}
            className="mx-auto max-h-[72vh] w-auto cursor-crosshair rounded shadow-lg touch-none"
          />
        </div>
      )}
    </div>
  );
}
