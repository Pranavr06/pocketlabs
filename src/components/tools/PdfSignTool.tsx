"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Loader2, PenTool, RotateCcw, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";

export function PdfSignTool() {
  const fileRef = useRef<HTMLInputElement>(null);
  const sigRef = useRef<HTMLCanvasElement>(null);
  const { consumePendingFiles } = useFileHandoff();

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [targetPage, setTargetPage] = useState(1);
  const [posX, setPosX] = useState(65);
  const [posY, setPosY] = useState(82);
  const [sigWidthPct, setSigWidthPct] = useState(22);
  const [drawing, setDrawing] = useState(false);
  const [working, setWorking] = useState(false);

  async function loadPdf(f: File) {
    setFile(f);
    const doc = await PDFDocument.load(await f.arrayBuffer());
    const count = doc.getPageCount();
    setPageCount(count);
    setTargetPage(count);
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      void loadPdf(handed[0]);
    }
  }, [consumePendingFiles]);

  function getPt(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = sigRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  }

  function clearSig() {
    const c = sigRef.current;
    if (!c) return;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
  }

  async function signPdf() {
    if (!file || !sigRef.current) return;
    setWorking(true);
    try {
      const pngBytes = await new Promise<ArrayBuffer>((res) =>
        sigRef.current!.toBlob((b) => void b!.arrayBuffer().then(res), "image/png")
      );
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const sigImg = await doc.embedPng(pngBytes);
      const pages = doc.getPages();
      const idx = Math.max(0, Math.min(pages.length - 1, targetPage - 1));
      const page = pages[idx];
      const { width, height } = page.getSize();
      const drawW = (sigWidthPct / 100) * width;
      const drawH = (drawW / sigImg.width) * sigImg.height;
      const x = (posX / 100) * width - drawW / 2;
      const y = height - (posY / 100) * height - drawH / 2;

      page.drawImage(sigImg, { x: Math.max(8, x), y: Math.max(8, y), width: drawW, height: drawH });
      const out = await doc.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-signed.pdf`
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-6">
        <div
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-bg)] p-6 text-center"
        >
          <input
            ref={fileRef}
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
            {file ? `${file.name} (${pageCount} pages)` : "Select a PDF to sign"}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--pl-muted)]">
              <PenTool className="h-3.5 w-3.5" strokeWidth={1.5} />
              Draw your signature
            </span>
            <button onClick={clearSig} className="inline-flex items-center gap-1 text-[var(--pl-subtle)]">
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Clear
            </button>
          </div>
          <canvas
            ref={sigRef}
            width={520}
            height={180}
            onPointerDown={(e) => {
              const ctx = sigRef.current!.getContext("2d")!;
              const pt = getPt(e);
              ctx.strokeStyle = "#111827";
              ctx.lineWidth = 3;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              setDrawing(true);
            }}
            onPointerMove={(e) => {
              if (!drawing) return;
              const ctx = sigRef.current!.getContext("2d")!;
              const pt = getPt(e);
              ctx.lineTo(pt.x, pt.y);
              ctx.stroke();
            }}
            onPointerUp={() => setDrawing(false)}
            onPointerLeave={() => setDrawing(false)}
            className="w-full cursor-crosshair rounded-lg border border-[var(--pl-border)] bg-white touch-none"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-6">
        <h2 className="text-sm font-medium">Signature placement</h2>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="block">
            <span className="mb-1 block text-[var(--pl-muted)]">Page number</span>
            <input
              type="number"
              min={1}
              max={pageCount}
              value={targetPage}
              onChange={(e) => setTargetPage(Number(e.target.value))}
              className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[var(--pl-muted)]">Size ({sigWidthPct}% width)</span>
            <input
              type="range"
              min={10}
              max={45}
              value={sigWidthPct}
              onChange={(e) => setSigWidthPct(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--pl-accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[var(--pl-muted)]">Horizontal ({posX}%)</span>
            <input
              type="range"
              min={10}
              max={90}
              value={posX}
              onChange={(e) => setPosX(Number(e.target.value))}
              className="w-full accent-[var(--pl-accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[var(--pl-muted)]">Vertical ({posY}%)</span>
            <input
              type="range"
              min={10}
              max={92}
              value={posY}
              onChange={(e) => setPosY(Number(e.target.value))}
              className="w-full accent-[var(--pl-accent)]"
            />
          </label>
        </div>

        <button
          disabled={!file || working}
          onClick={() => void signPdf()}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--pl-accent)] text-sm font-medium text-[var(--pl-accent-fg)] disabled:opacity-40"
        >
          {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={1.5} />}
          Sign &amp; download PDF
        </button>
      </div>
    </div>
  );
}
