"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { Download, Images, Loader2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";
import { getPdfJs } from "@/lib/pdf-client";

export function PdfImagesTool() {
  const { consumePendingFiles } = useFileHandoff();
  const [mode, setMode] = useState<"pdf-to-img" | "img-to-pdf">("pdf-to-img");
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed.length > 0) {
      if (handed[0].type.startsWith("image/")) setMode("img-to-pdf");
      else setMode("pdf-to-img");
    }
  }, [consumePendingFiles]);

  async function pdfToImages(file: File) {
    setWorking(true);
    try {
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const zip = new JSZip();

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const vp = page.getViewport({ scale: 1.75 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        await page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
        const blob = await new Promise<Blob>((res) =>
          canvas.toBlob((b) => res(b!), "image/png")
        );
        zip.file(`page-${String(i).padStart(2, "0")}.png`, blob);
      }

      downloadBlob(
        await zip.generateAsync({ type: "blob" }),
        `${stripExtension(file.name)}-pages.zip`
      );
    } finally {
      setWorking(false);
    }
  }

  async function imagesToPdf(files: FileList) {
    setWorking(true);
    try {
      const pdf = await PDFDocument.create();
      for (const f of Array.from(files)) {
        const bmp = await createImageBitmap(f);
        const c = document.createElement("canvas");
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext("2d")!.drawImage(bmp, 0, 0);
        const pngBytes = await new Promise<ArrayBuffer>((res) =>
          c.toBlob((b) => void b!.arrayBuffer().then(res), "image/png")
        );
        const img = await pdf.embedPng(pngBytes);
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const out = await pdf.save();
      downloadBlob(
        new Blob([out as BlobPart], { type: "application/pdf" }),
        "pocketlabs-images.pdf"
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-1">
        <button
          onClick={() => setMode("pdf-to-img")}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            mode === "pdf-to-img"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
              : "text-[var(--pl-muted)]"
          }`}
        >
          PDF → PNG (ZIP)
        </button>
        <button
          onClick={() => setMode("img-to-pdf")}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            mode === "img-to-pdf"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
              : "text-[var(--pl-muted)]"
          }`}
        >
          Images → PDF
        </button>
      </div>

      {mode === "pdf-to-img" ? (
        <div
          onClick={() => pdfInputRef.current?.click()}
          className="cursor-pointer rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-10 text-center"
        >
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void pdfToImages(f);
            }}
          />
          {working ? (
            <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-emerald-500" />
          ) : (
            <Images className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
          )}
          <p className="text-sm font-medium">Select a PDF to export every page as PNG (ZIP)</p>
        </div>
      ) : (
        <div
          onClick={() => imgInputRef.current?.click()}
          className="cursor-pointer rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-10 text-center"
        >
          <input
            ref={imgInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void imagesToPdf(e.target.files);
            }}
          />
          {working ? (
            <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-emerald-500" />
          ) : (
            <Upload className="mx-auto mb-2 h-6 w-6 text-emerald-500" />
          )}
          <p className="text-sm font-medium">Select multiple images to combine into one PDF</p>
        </div>
      )}
    </div>
  );
}
