"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Loader2, Minimize2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";
import { getPdfJs } from "@/lib/pdf-client";

export function PdfCompressTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.65);
  const [scale, setScale] = useState(1.2);
  const [working, setWorking] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      setFile(handed[0]);
    }
  }, [consumePendingFiles]);

  async function compress() {
    if (!file) return;
    setWorking(true);
    setOutputBlob(null);
    try {
      const pdfjs = await getPdfJs();
      const src = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= src.numPages; i++) {
        const page = await src.getPage(i);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;

        const jpgBytes = await new Promise<ArrayBuffer>((resolve) =>
          canvas.toBlob((b) => void b!.arrayBuffer().then(resolve), "image/jpeg", quality)
        );
        const embedded = await outDoc.embedJpg(jpgBytes);
        const newPage = outDoc.addPage([vp.width, vp.height]);
        newPage.drawImage(embedded, { x: 0, y: 0, width: vp.width, height: vp.height });
      }

      const bytes = await outDoc.save();
      setOutputBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }));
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
            if (f) {
              setFile(f);
              setOutputBlob(null);
            }
          }}
        />
        <Minimize2 className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Drop an oversized PDF"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs">
          <span className="mb-1 flex justify-between">
            <span>JPEG Quality</span>
            <span className="font-mono">{Math.round(quality * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.3}
            max={0.95}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </label>
        <label className="block text-xs">
          <span className="mb-1 flex justify-between">
            <span>Render Scale</span>
            <span className="font-mono">{scale}x</span>
          </span>
          <input
            type="range"
            min={0.75}
            max={2}
            step={0.25}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          disabled={!file || working}
          onClick={() => void compress()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 disabled:opacity-40"
        >
          {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Compress PDF
        </button>

        {outputBlob && file && (
          <button
            onClick={() =>
              downloadBlob(outputBlob, `${stripExtension(file.name)}-compressed.pdf`)
            }
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-200"
          >
            <Download className="h-4 w-4" />
            Download ({formatBytes(outputBlob.size)})
          </button>
        )}
      </div>
    </div>
  );
}
