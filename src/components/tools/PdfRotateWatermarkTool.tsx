"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Download, Loader2, Stamp } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";

export function PdfRotateWatermarkTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [watermark, setWatermark] = useState("POCKETLABS · DRAFT");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      setFile(handed[0]);
    }
  }, [consumePendingFiles]);

  async function applyAndDownload() {
    if (!file) return;
    setWorking(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);

      for (const page of doc.getPages()) {
        if (rotation !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rotation) % 360));
        }
        if (watermark.trim()) {
          const { width, height } = page.getSize();
          page.drawText(watermark.trim(), {
            x: width * 0.18,
            y: height * 0.45,
            size: Math.max(22, Math.min(48, width * 0.06)),
            font,
            color: rgb(0.55, 0.55, 0.55),
            opacity: 0.25,
            rotate: degrees(32),
          });
        }
      }

      const bytes = await doc.save();
      downloadBlob(
        new Blob([bytes as BlobPart], { type: "application/pdf" }),
        `${stripExtension(file.name)}-updated.pdf`
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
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
            if (f) setFile(f);
          }}
        />
        <Stamp className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">{file ? file.name : "Select a PDF"}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs text-[var(--pl-muted)]">Rotate All Pages</span>
          <div className="grid grid-cols-4 gap-2">
            {([0, 90, 180, 270] as const).map((deg) => (
              <button
                key={deg}
                onClick={() => setRotation(deg)}
                className={`rounded-lg border py-2 font-mono text-xs ${
                  rotation === deg
                    ? "border-emerald-500/50 bg-emerald-500/15"
                    : "border-[var(--pl-border)] bg-[var(--pl-surface-2)]"
                }`}
              >
                {deg}°
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs">
          <span className="mb-1.5 block text-[var(--pl-muted)]">
            Watermark Text (leave blank to skip)
          </span>
          <input
            value={watermark}
            onChange={(e) => setWatermark(e.target.value)}
            className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs outline-none"
          />
        </label>
      </div>

      <button
        disabled={!file || working}
        onClick={() => void applyAndDownload()}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 disabled:opacity-40"
      >
        {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Apply &amp; Download PDF
      </button>
    </div>
  );
}
