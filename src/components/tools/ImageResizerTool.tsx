"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, Download, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";

export function ImageResizerTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [naturalW, setNaturalW] = useState(0);
  const [naturalH, setNaturalH] = useState(0);
  const [width, setWidth] = useState(1280);
  const [height, setHeight] = useState(720);
  const [lockAspect, setLockAspect] = useState(true);
  const [cropMode, setCropMode] = useState<"stretch" | "cover-center">("cover-center");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function loadImage(next: File) {
    setFile(next);
    const bmp = await createImageBitmap(next);
    setNaturalW(bmp.width);
    setNaturalH(bmp.height);
    setWidth(bmp.width);
    setHeight(bmp.height);
    setPreviewUrl(URL.createObjectURL(next));
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && handed[0].type.startsWith("image/")) {
      void loadImage(handed[0]);
    }
  }, [consumePendingFiles]);

  function applyWidth(nextW: number) {
    setWidth(nextW);
    if (lockAspect && naturalW > 0) {
      setHeight(Math.max(1, Math.round((nextW / naturalW) * naturalH)));
    }
  }

  function applyPreset(wRatio: number, hRatio: number) {
    setLockAspect(false);
    const baseW = width || 1280;
    setHeight(Math.max(1, Math.round((baseW * hRatio) / wRatio)));
  }

  async function exportImage() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const ctx = canvas.getContext("2d")!;

    if (cropMode === "stretch") {
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    } else {
      const scale = Math.max(canvas.width / bmp.width, canvas.height / bmp.height);
      const sw = canvas.width / scale;
      const sh = canvas.height / scale;
      const sx = (bmp.width - sw) / 2;
      const sy = (bmp.height - sh) / 2;
      ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    }

    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${stripExtension(file.name)}-${width}x${height}.png`);
    }, "image/png");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-5">
        <button
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)] py-4 text-xs font-medium"
        >
          <Upload className="h-4 w-4 text-emerald-500" />
          {file ? file.name : "Select Image"}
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

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs">
            <span className="mb-1 block text-[var(--pl-muted)]">Width (px)</span>
            <input
              type="number"
              value={width}
              onChange={(e) => applyWidth(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 font-mono text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-[var(--pl-muted)]">Height (px)</span>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 font-mono text-xs"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={lockAspect}
            onChange={(e) => setLockAspect(e.target.checked)}
            className="accent-emerald-500"
          />
          Lock original aspect ratio
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => applyPreset(16, 9)}
            className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1 text-xs"
          >
            16:9
          </button>
          <button
            onClick={() => applyPreset(1, 1)}
            className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1 text-xs"
          >
            1:1 Square
          </button>
          <button
            onClick={() => applyPreset(4, 3)}
            className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1 text-xs"
          >
            4:3
          </button>
        </div>

        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setCropMode("cover-center")}
            className={`flex-1 rounded-lg border py-2 ${
              cropMode === "cover-center"
                ? "border-emerald-500/50 bg-emerald-500/15"
                : "border-[var(--pl-border)]"
            }`}
          >
            Center Crop
          </button>
          <button
            onClick={() => setCropMode("stretch")}
            className={`flex-1 rounded-lg border py-2 ${
              cropMode === "stretch"
                ? "border-emerald-500/50 bg-emerald-500/15"
                : "border-[var(--pl-border)]"
            }`}
          >
            Fit / Stretch
          </button>
        </div>

        <button
          disabled={!file}
          onClick={() => void exportImage()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Export PNG ({width} × {height})
        </button>
      </div>

      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6 lg:col-span-7">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Preview"
            className="max-h-[60vh] max-w-full rounded-lg object-contain"
          />
        ) : (
          <div className="text-center text-xs text-[var(--pl-muted)]">
            <Crop className="mx-auto mb-2 h-7 w-7" />
            Original dimensions will appear here.
          </div>
        )}
      </div>
    </div>
  );
}
