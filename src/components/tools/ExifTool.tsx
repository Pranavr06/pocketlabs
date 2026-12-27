"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileWarning, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

interface ExifSummary {
  name: string;
  type: string;
  size: string;
  dimensions: string;
  hasExifMarker: boolean;
  asciiStrings: string[];
}

function scanBinaryAsciiMarkers(buf: ArrayBuffer): {
  hasExifMarker: boolean;
  asciiStrings: string[];
} {
  const bytes = new Uint8Array(buf.slice(0, 65536));
  const decoder = new TextDecoder("latin1");
  const chunk = decoder.decode(bytes);
  const hasExifMarker = chunk.includes("Exif\0\0") || chunk.includes("http://ns.adobe.com");
  const matches = chunk.match(/[A-Za-z0-9][A-Za-z0-9 .:/_-]{5,48}/g) ?? [];
  const filtered = Array.from(new Set(matches))
    .filter((s) => /canon|nikon|sony|apple|iphone|samsung|pixel|adobe|photoshop|exif|202\d/i.test(s))
    .slice(0, 12);
  return { hasExifMarker, asciiStrings: filtered };
}

export function ExifTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<ExifSummary | null>(null);

  async function inspect(next: File) {
    setFile(next);
    const bmp = await createImageBitmap(next);
    const buf = await next.arrayBuffer();
    const { hasExifMarker, asciiStrings } = scanBinaryAsciiMarkers(buf);
    setSummary({
      name: next.name,
      type: next.type || "unknown",
      size: formatBytes(next.size),
      dimensions: `${bmp.width} × ${bmp.height}`,
      hasExifMarker,
      asciiStrings,
    });
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && handed[0].type.startsWith("image/")) {
      void inspect(handed[0]);
    }
  }, [consumePendingFiles]);

  async function stripAndDownload() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0);
    const outMime = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
    const ext = outMime === "image/jpeg" ? "jpg" : "png";
    canvas.toBlob(
      (blob) => {
        if (blob) downloadBlob(blob, `${stripExtension(file.name)}-no-exif.${ext}`);
      },
      outMime,
      0.94
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)]/60 p-8 text-center transition hover:border-emerald-500/50"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void inspect(f);
          }}
        />
        <Upload className="mx-auto mb-2.5 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">
          {file ? file.name : "Drop an image to inspect & strip EXIF metadata"}
        </p>
      </div>

      {summary && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <Box label="Dimensions" value={summary.dimensions} />
            <Box label="Size" value={summary.size} />
            <Box label="MIME" value={summary.type} />
            <Box
              label="EXIF / XMP Header"
              value={summary.hasExifMarker ? "Detected" : "None found"}
            />
          </div>

          {summary.asciiStrings.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-500">
                <FileWarning className="h-3.5 w-3.5" />
                Embedded Metadata Strings Found
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {summary.asciiStrings.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-amber-500/25 px-2 py-0.5 text-[11px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => void stripAndDownload()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950"
          >
            <Download className="h-4 w-4" />
            Export Clean Image (Metadata Stripped)
          </button>
        </div>
      )}
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-3">
      <div className="text-[11px] text-[var(--pl-muted)]">{label}</div>
      <div className="mt-0.5 font-mono text-xs font-semibold">{value}</div>
    </div>
  );
}
