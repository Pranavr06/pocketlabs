"use client";

import { useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import JSZip from "jszip";
import { Archive, Download, Loader2, Trash2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png" | "image/avif";

interface ProcessedItem {
  id: string;
  originalName: string;
  originalSize: number;
  outputBlob: Blob;
  outputName: string;
  outputSize: number;
  previewUrl: string;
}

function extFor(mime: OutputFormat): string {
  if (mime === "image/webp") return "webp";
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/avif") return "avif";
  return "png";
}

async function svgFileToPngFile(file: File): Promise<File> {
  const svgText = await file.text();
  const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Invalid SVG file"));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || 1024;
    canvas.height = img.naturalHeight || 1024;
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pngBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("SVG render failed"))), "image/png")
    );
    return new File([pngBlob], `${stripExtension(file.name)}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageStudioTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(0.8);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<ProcessedItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handed = consumePendingFiles();
    const imgs = handed.filter((f) => f.type.startsWith("image/") || f.name.endsWith(".svg"));
    if (imgs.length) setFiles(imgs);
  }, [consumePendingFiles]);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const valid = Array.from(fileList).filter(
      (f) => f.type.startsWith("image/") || f.name.toLowerCase().endsWith(".svg")
    );
    if (valid.length === 0) {
      setError("Drop PNG, JPEG, WebP, AVIF, or SVG files.");
      return;
    }
    setError(null);
    setFiles((prev) => [...prev, ...valid]);
  }

  async function processBatch() {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    const nextResults: ProcessedItem[] = [];

    try {
      for (const raw of files) {
        const file =
          raw.name.toLowerCase().endsWith(".svg") || raw.type === "image/svg+xml"
            ? await svgFileToPngFile(raw)
            : raw;

        const compressed = await imageCompression(file, {
          maxWidthOrHeight: maxDimension,
          initialQuality: quality,
          fileType: format,
          useWebWorker: true,
        });

        const outputName = `${stripExtension(raw.name)}.${extFor(format)}`;
        nextResults.push({
          id: `${raw.name}-${raw.size}-${Math.random().toString(36).slice(2)}`,
          originalName: raw.name,
          originalSize: raw.size,
          outputBlob: compressed,
          outputName,
          outputSize: compressed.size,
          previewUrl: URL.createObjectURL(compressed),
        });
      }

      setResults((prev) => {
        prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        return nextResults;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image processing failed.");
    } finally {
      setProcessing(false);
    }
  }

  async function downloadAllZip() {
    const zip = new JSZip();
    for (const item of results) zip.file(item.outputName, item.outputBlob);
    downloadBlob(await zip.generateAsync({ type: "blob" }), "pocketlabs-images.zip");
  }

  const totalOriginal = results.reduce((acc, r) => acc + r.originalSize, 0);
  const totalOutput = results.reduce((acc, r) => acc + r.outputSize, 0);
  const savingsPct =
    totalOriginal > 0 ? Math.round(((totalOriginal - totalOutput) / totalOriginal) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center transition hover:border-emerald-500/50"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml,.svg"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <Upload className="mx-auto mb-3 h-6 w-6 text-emerald-500" />
            <p className="text-sm font-medium">
              Drop PNG, JPG, WebP, AVIF, or SVG files
            </p>
            <p className="mt-1 text-xs text-[var(--pl-muted)]">
              Batch compressed in Web Workers — 0 bytes uploaded.
            </p>
          </div>

          {files.length > 0 && (
            <div className="mt-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                  Queue ({files.length})
                </span>
                <button
                  onClick={() => setFiles([])}
                  className="text-xs text-[var(--pl-muted)] hover:text-rose-400"
                >
                  Clear
                </button>
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {files.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs"
                  >
                    <span className="truncate pr-3">{file.name}</span>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-[var(--pl-muted)]">
                        {formatBytes(file.size)}
                      </span>
                      <button
                        onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}
                        className="text-[var(--pl-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
            Output Settings
          </h2>

          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { label: "WebP", value: "image/webp" },
                { label: "JPEG", value: "image/jpeg" },
                { label: "PNG", value: "image/png" },
                { label: "AVIF", value: "image/avif" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                onClick={() => setFormat(option.value)}
                className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                  format === option.value
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
                    : "border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-[var(--pl-muted)]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span>Quality</span>
              <span className="font-mono text-emerald-500">
                {Math.round(quality * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.02}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span>Max Dimension</span>
              <span className="font-mono text-emerald-500">{maxDimension}px</span>
            </div>
            <input
              type="range"
              min={480}
              max={3840}
              step={120}
              value={maxDimension}
              onChange={(e) => setMaxDimension(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <button
            disabled={files.length === 0 || processing}
            onClick={() => void processBatch()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            Compress &amp; Convert ({files.length})
          </button>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-400">
              {error}
            </div>
          )}
        </div>
      </div>

      {results.length > 0 && (
        <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Output ({results.length})</h2>
              <p className="text-xs text-[var(--pl-muted)]">
                {formatBytes(totalOriginal)} →{" "}
                <span className="font-mono text-emerald-500">
                  {formatBytes(totalOutput)}
                </span>{" "}
                ({savingsPct >= 0 ? `-${savingsPct}%` : `+${Math.abs(savingsPct)}%`})
              </p>
            </div>
            <button
              onClick={() => void downloadAllZip()}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-200"
            >
              <Archive className="h-3.5 w-3.5" />
              Download ZIP
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)]"
              >
                <div className="flex h-36 items-center justify-center bg-black/25 p-2">
                  <img
                    src={item.previewUrl}
                    alt={item.outputName}
                    className="max-h-full max-w-full rounded object-contain"
                  />
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-xs font-medium">{item.outputName}</p>
                  <p className="font-mono text-[11px] text-[var(--pl-muted)]">
                    {formatBytes(item.originalSize)} → {formatBytes(item.outputSize)}
                  </p>
                  <button
                    onClick={() => downloadBlob(item.outputBlob, item.outputName)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
