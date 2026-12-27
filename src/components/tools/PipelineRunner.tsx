"use client";

import { useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  Play,
  Upload,
  Workflow,
} from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

type PipelinePresetId = "screenshot-print-pdf" | "image-clean-webp" | "pdf-merge-watermark";

interface PresetInfo {
  id: PipelinePresetId;
  title: string;
  steps: string[];
  accept: string;
  multiple: boolean;
}

const PRESETS: PresetInfo[] = [
  {
    id: "screenshot-print-pdf",
    title: "Dark Screenshot → Invert for Print → Compress → Export PDF",
    steps: ["Invert Colors", "Compress Image", "Wrap into A4 PDF"],
    accept: "image/png,image/jpeg,image/webp",
    multiple: true,
  },
  {
    id: "image-clean-webp",
    title: "Strip EXIF → Resize (1600px) → Convert to WebP",
    steps: ["Strip EXIF via Canvas", "Resize ≤1600px", "Encode WebP"],
    accept: "image/png,image/jpeg,image/webp",
    multiple: false,
  },
  {
    id: "pdf-merge-watermark",
    title: "Merge PDFs → Add Diagonal Watermark → Export PDF",
    steps: ["Merge PDFs", "Stamp Watermark", "Export PDF"],
    accept: "application/pdf,.pdf",
    multiple: true,
  },
];

async function invertImageFile(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.drawImage(bitmap, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 255 - d[i];
    d[i + 1] = 255 - d[i + 1];
    d[i + 2] = 255 - d[i + 2];
  }
  ctx.putImageData(imgData, 0, 0);
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Invert failed"))), "image/png")
  );
}

export function PipelineRunner() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [preset, setPreset] = useState<PipelinePresetId>("screenshot-print-pdf");
  const [files, setFiles] = useState<File[]>([]);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL · POCKETLAB");
  const [running, setRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number>(0);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState("pipeline-output.pdf");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed.length > 0) {
      setFiles(handed);
      if (handed.every((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"))) {
        setPreset("pdf-merge-watermark");
      }
    }
  }, [consumePendingFiles]);

  const activePreset = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];

  async function runPipeline() {
    if (files.length === 0) return;
    setRunning(true);
    setError(null);
    setOutputBlob(null);
    setCompletedSteps(0);

    try {
      if (preset === "screenshot-print-pdf") {
        const pdf = await PDFDocument.create();
        const invertedFiles: File[] = [];
        for (const f of files) {
          const invBlob = await invertImageFile(f);
          invertedFiles.push(new File([invBlob], f.name, { type: "image/png" }));
        }
        setCompletedSteps(1);

        const compressedBlobs: Blob[] = [];
        for (const inv of invertedFiles) {
          const comp = await imageCompression(inv, {
            maxWidthOrHeight: 1800,
            initialQuality: 0.82,
            fileType: "image/jpeg",
            useWebWorker: true,
          });
          compressedBlobs.push(comp);
        }
        setCompletedSteps(2);

        for (const blob of compressedBlobs) {
          const bytes = await blob.arrayBuffer();
          const img = await pdf.embedJpg(bytes);
          const page = pdf.addPage([595.28, 841.89]); // A4
          const margin = 36;
          const maxW = 595.28 - margin * 2;
          const maxH = 841.89 - margin * 2;
          const scale = Math.min(maxW / img.width, maxH / img.height, 1);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          page.drawImage(img, {
            x: (595.28 - drawW) / 2,
            y: 841.89 - margin - drawH,
            width: drawW,
            height: drawH,
          });
        }
        const out = await pdf.save();
        setCompletedSteps(3);
        setOutputBlob(new Blob([out as BlobPart], { type: "application/pdf" }));
        setOutputName("print-ready-screenshots.pdf");
      } else if (preset === "image-clean-webp") {
        const target = files[0];
        const bitmap = await createImageBitmap(target);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.drawImage(bitmap, 0, 0);
        const cleanBlob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))),
            "image/png"
          )
        );
        setCompletedSteps(1);

        const cleanFile = new File([cleanBlob], target.name, { type: "image/png" });
        const resized = await imageCompression(cleanFile, {
          maxWidthOrHeight: 1600,
          initialQuality: 0.85,
          fileType: "image/webp",
          useWebWorker: true,
        });
        setCompletedSteps(2);
        setCompletedSteps(3);
        setOutputBlob(resized);
        setOutputName(`${stripExtension(target.name)}-clean.webp`);
      } else if (preset === "pdf-merge-watermark") {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        setCompletedSteps(1);

        const font = await merged.embedFont(StandardFonts.HelveticaBold);
        for (const page of merged.getPages()) {
          const { width, height } = page.getSize();
          page.drawText(watermarkText || "POCKETLAB", {
            x: width * 0.16,
            y: height * 0.42,
            size: Math.max(24, Math.min(48, width * 0.06)),
            font,
            color: rgb(0.55, 0.55, 0.55),
            opacity: 0.25,
            rotate: degrees(32),
          });
        }
        setCompletedSteps(2);

        const out = await merged.save();
        setCompletedSteps(3);
        setOutputBlob(new Blob([out as BlobPart], { type: "application/pdf" }));
        setOutputName("merged-watermarked.pdf");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pipeline execution failed.");
    } finally {
      setRunning(false);
    }
  }

  const totalInputBytes = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        {PRESETS.map((p) => {
          const active = p.id === preset;
          return (
            <button
              key={p.id}
              onClick={() => {
                setPreset(p.id);
                setOutputBlob(null);
                setCompletedSteps(0);
                setError(null);
              }}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-emerald-500/50 bg-emerald-500/10"
                  : "border-[var(--pl-border)] bg-[var(--pl-surface)] hover:border-emerald-500/30"
              }`}
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                <Workflow className="h-4 w-4" />
                Pipeline Preset
              </div>
              <p className="text-sm font-semibold">{p.title}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {activePreset.steps.map((step, i) => {
            const done = completedSteps > i;
            return (
              <div key={step} className="flex items-center gap-2">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    done
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200"
                      : "border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-[var(--pl-muted)]"
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>
                    {i + 1}. {step}
                  </span>
                </div>
                {i < activePreset.steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--pl-muted)]" />
                )}
              </div>
            );
          })}
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) setFiles(Array.from(e.dataTransfer.files));
          }}
          className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)]/60 p-8 text-center transition hover:border-emerald-500/50"
        >
          <input
            ref={inputRef}
            type="file"
            accept={activePreset.accept}
            multiple={activePreset.multiple}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) setFiles(Array.from(e.target.files));
            }}
          />
          <Upload className="mx-auto mb-2.5 h-6 w-6 text-emerald-500" />
          <p className="text-sm font-medium">
            {files.length > 0
              ? `${files.length} file(s) staged (${formatBytes(totalInputBytes)})`
              : "Drop input files for this pipeline"}
          </p>
          <p className="mt-1 text-xs text-[var(--pl-muted)]">
            Accepts: {activePreset.accept}
          </p>
        </div>

        {preset === "pdf-merge-watermark" && (
          <label className="block max-w-sm">
            <span className="mb-1 block text-xs text-[var(--pl-muted)]">
              Watermark Text
            </span>
            <input
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs outline-none focus:border-emerald-500/50"
            />
          </label>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            disabled={files.length === 0 || running}
            onClick={() => void runPipeline()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run Pipeline
          </button>

          {outputBlob && (
            <button
              onClick={() => downloadBlob(outputBlob, outputName)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <Download className="h-4 w-4" />
              Download {outputName} ({formatBytes(outputBlob.size)})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
