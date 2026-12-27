"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, Sparkles, Undo2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";

export function BadgeCleanupTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const { consumePendingFiles } = useFileHandoff();

  const [file, setFile] = useState<File | null>(null);
  const [brushSize, setBrushSize] = useState(22);
  const [drawing, setDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [hasMask, setHasMask] = useState(false);

  async function loadImage(next: File) {
    setFile(next);
    setHistory([]);
    setHasMask(false);
    const bitmap = await createImageBitmap(next);
    const canvas = canvasRef.current!;
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);

    const mask = document.createElement("canvas");
    mask.width = bitmap.width;
    mask.height = bitmap.height;
    maskRef.current = mask;
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && handed[0].type.startsWith("image/")) {
      void loadImage(handed[0]);
    }
  }, [consumePendingFiles]);

  function paintAt(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    if (!canvas || !mask) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "rgba(244, 63, 94, 0.55)";
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    const mctx = mask.getContext("2d")!;
    mctx.fillStyle = "#ffffff";
    mctx.beginPath();
    mctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    mctx.fill();
    setHasMask(true);
  }

  function inpaintMaskedArea() {
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    if (!canvas || !mask || history.length === 0) return;

    // Restore clean pixels from last saved history snapshot before inpainting
    const ctx = canvas.getContext("2d")!;
    const cleanSnapshot = history[history.length - 1];
    ctx.putImageData(cleanSnapshot, 0, 0);

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const maskData = mask.getContext("2d")!.getImageData(0, 0, mask.width, mask.height).data;
    const w = canvas.width;
    const h = canvas.height;
    const out = new Uint8ClampedArray(img.data);

    // Multi-pass neighbor diffusion from unmasked boundary pixels inward
    const isMasked = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      isMasked[i] = maskData[i * 4] > 128 ? 1 : 0;
    }

    for (let pass = 0; pass < 24; pass++) {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (!isMasked[idx]) continue;

          let r = 0,
            g = 0,
            b = 0,
            count = 0;
          const neighbors = [idx - 1, idx + 1, idx - w, idx + w];
          for (const n of neighbors) {
            if (!isMasked[n] || pass > 0) {
              r += out[n * 4];
              g += out[n * 4 + 1];
              b += out[n * 4 + 2];
              count++;
            }
          }
          if (count > 0) {
            out[idx * 4] = Math.round(r / count);
            out[idx * 4 + 1] = Math.round(g / count);
            out[idx * 4 + 2] = Math.round(b / count);
          }
        }
      }
    }

    img.data.set(out);
    ctx.putImageData(img, 0, 0);
    mask.getContext("2d")!.clearRect(0, 0, w, h);
    setHasMask(false);
  }

  function undo() {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0) return;
    const prev = history[history.length - 1];
    canvas.getContext("2d")!.putImageData(prev, 0, 0);
    setHistory((h) => h.slice(0, -1));
    maskRef.current?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setHasMask(false);
  }

  function downloadResult() {
    if (!canvasRef.current || !file) return;
    canvasRef.current.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${stripExtension(file.name)}-cleaned.png`);
    }, "image/png");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs font-medium"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-500" />
            {file ? file.name : "Upload Image"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void loadImage(f);
            }}
          />

          <label className="flex items-center gap-2 text-xs text-[var(--pl-muted)]">
            Brush: {brushSize}px
            <input
              type="range"
              min={8}
              max={64}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="accent-emerald-500"
            />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={history.length === 0}
            onClick={undo}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--pl-border)] px-3 py-1.5 text-xs disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            disabled={!hasMask}
            onClick={inpaintMaskedArea}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-40"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Inpaint Selection
          </button>
          <button
            disabled={!file}
            onClick={downloadResult}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export PNG
          </button>
        </div>
      </div>

      <div className="overflow-auto rounded-2xl border border-[var(--pl-border)] bg-black/30 p-4 text-center">
        {!file && (
          <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
            <Eraser className="mb-3 h-8 w-8 text-[var(--pl-muted)]" />
            <p className="text-sm font-medium">
              Paint over a small corner badge or watermark, then click Inpaint Selection
            </p>
          </div>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (!file || !canvasRef.current) return;
            const ctx = canvasRef.current.getContext("2d")!;
            setHistory((prev) => [
              ...prev.slice(-9),
              ctx.getImageData(0, 0, canvasRef.current!.width, canvasRef.current!.height),
            ]);
            setDrawing(true);
            paintAt(e);
          }}
          onPointerMove={(e) => {
            if (drawing) paintAt(e);
          }}
          onPointerUp={() => setDrawing(false)}
          className={`mx-auto max-h-[70vh] w-auto cursor-crosshair rounded shadow-lg touch-none ${
            file ? "block" : "hidden"
          }`}
        />
      </div>
    </div>
  );
}
