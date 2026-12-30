"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  Camera,
  Download,
  Loader2,
  RotateCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob } from "@/lib/format";

type ScanFilter = "original" | "grayscale" | "bw";

interface ScannedPage {
  id: string;
  name: string;
  file: File;
  rotation: number;
  filter: ScanFilter;
  previewUrl: string;
}

async function renderFilteredCanvas(page: ScannedPage): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(page.file);
  const rotated = page.rotation % 180 !== 0;
  const canvas = document.createElement("canvas");
  canvas.width = rotated ? bmp.height : bmp.width;
  canvas.height = rotated ? bmp.width : bmp.height;
  const ctx = canvas.getContext("2d")!;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((page.rotation * Math.PI) / 180);
  ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  ctx.restore();

  if (page.filter !== "original") {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (page.filter === "grayscale") {
        const boosted = Math.min(255, Math.max(0, (lum - 128) * 1.25 + 132));
        d[i] = d[i + 1] = d[i + 2] = boosted;
      } else {
        const bw = lum > 145 ? 255 : 22;
        d[i] = d[i + 1] = d[i + 2] = bw;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  return canvas;
}

export function PdfScannerStudioTool() {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [defaultFilter, setDefaultFilter] = useState<ScanFilter>("bw");
  const [working, setWorking] = useState(false);

  async function addFiles(list: FileList | File[]) {
    const arr = Array.from(list).filter((f) => f.type.startsWith("image/"));
    if (arr.length === 0) return;

    const added: ScannedPage[] = [];
    for (const f of arr) {
      const item: ScannedPage = {
        id: `${f.name}-${Math.random().toString(36).slice(2)}`,
        name: f.name,
        file: f,
        rotation: 0,
        filter: defaultFilter,
        previewUrl: "",
      };
      const canvas = await renderFilteredCanvas(item);
      item.previewUrl = canvas.toDataURL("image/jpeg", 0.72);
      added.push(item);
    }
    setPages((prev) => [...prev, ...added]);
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed.length > 0) void addFiles(handed);
  }, [consumePendingFiles]);

  async function updatePage(id: string, patch: Partial<Pick<ScannedPage, "rotation" | "filter">>) {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    const target = pages.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    const canvas = await renderFilteredCanvas(updated);
    const previewUrl = canvas.toDataURL("image/jpeg", 0.72);
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...updated, previewUrl } : p))
    );
  }

  async function exportPdf() {
    if (pages.length === 0) return;
    setWorking(true);
    try {
      const pdf = await PDFDocument.create();
      for (const p of pages) {
        const canvas = await renderFilteredCanvas(p);
        const jpgBytes = await new Promise<ArrayBuffer>((res) =>
          canvas.toBlob((b) => void b!.arrayBuffer().then(res), "image/jpeg", 0.85)
        );
        const img = await pdf.embedJpg(jpgBytes);
        const page = pdf.addPage([595.28, 841.89]);
        const margin = 24;
        const scale = Math.min(
          (595.28 - margin * 2) / img.width,
          (841.89 - margin * 2) / img.height
        );
        const w = img.width * scale;
        const h = img.height * scale;
        page.drawImage(img, {
          x: (595.28 - w) / 2,
          y: (841.89 - h) / 2,
          width: w,
          height: h,
        });
      }
      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        "pocketlabs-scan.pdf"
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => cameraRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--pl-accent)] px-3.5 text-xs font-medium text-[var(--pl-accent-fg)]"
          >
            <Camera className="h-4 w-4" strokeWidth={1.5} />
            Scan with camera
          </button>
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void addFiles(e.target.files);
            }}
          />

          <button
            onClick={() => uploadRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3.5 text-xs font-medium"
          >
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            Add photos
          </button>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void addFiles(e.target.files);
            }}
          />

          <select
            value={defaultFilter}
            onChange={(e) => setDefaultFilter(e.target.value as ScanFilter)}
            className="h-9 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 text-xs outline-none"
          >
            <option value="bw">Default: B&amp;W scan</option>
            <option value="grayscale">Default: Grayscale</option>
            <option value="original">Default: Original color</option>
          </select>
        </div>

        <button
          disabled={pages.length === 0 || working}
          onClick={() => void exportPdf()}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-4 text-xs font-medium disabled:opacity-40"
        >
          {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={1.5} />}
          Export PDF ({pages.length})
        </button>
      </div>

      {pages.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center">
          <Camera className="mb-3 h-7 w-7 text-[var(--pl-muted)]" strokeWidth={1.5} />
          <p className="text-sm font-medium">
            Capture notes or assignments from your phone camera, apply scan filters, and export a clean PDF
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p, idx) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)]"
            >
              <div className="flex h-52 items-center justify-center bg-[var(--pl-surface-2)] p-2">
                <img
                  src={p.previewUrl}
                  alt={`Scan page ${idx + 1}`}
                  className="max-h-full max-w-full rounded object-contain"
                />
              </div>
              <div className="space-y-2 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-medium">Page {idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => void updatePage(p.id, { rotation: (p.rotation + 90) % 360 })}
                      className="rounded border border-[var(--pl-border)] p-1"
                      aria-label="Rotate page"
                    >
                      <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => setPages((prev) => prev.filter((item) => item.id !== p.id))}
                      className="rounded border border-[var(--pl-border)] p-1 text-rose-500"
                      aria-label="Delete page"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[11px]">
                  {(["bw", "grayscale", "original"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => void updatePage(p.id, { filter: f })}
                      className={`rounded border py-1 ${
                        p.filter === f
                          ? "border-[var(--pl-accent)] bg-[var(--pl-surface-2)] font-medium"
                          : "border-[var(--pl-border)] text-[var(--pl-muted)]"
                      }`}
                    >
                      {f === "bw" ? "B&W" : f === "grayscale" ? "Gray" : "Color"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
