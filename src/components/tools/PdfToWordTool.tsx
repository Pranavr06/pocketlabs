"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";
import { getPdfJs } from "@/lib/pdf-client";

export function PdfToWordTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function extract(f: File) {
    setFile(f);
    setLoading(true);
    try {
      const pdfjs = await getPdfJs();
      const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
      const pages: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        const line = content.items.map((it) => ("str" in it ? it.str : "")).join(" ");
        pages.push(`--- Page ${i} ---\n${line}`);
      }
      setText(pages.join("\n\n"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && (handed[0].type === "application/pdf" || handed[0].name.endsWith(".pdf"))) {
      void extract(handed[0]);
    }
  }, [consumePendingFiles]);

  function exportDoc() {
    if (!text.trim() || !file) return;
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${stripExtension(
      file.name
    )}</title></head><body style="font-family:Calibri,Arial,sans-serif;line-height:1.5;">${escaped}</body></html>`;
    downloadBlob(
      new Blob([html], { type: "application/msword" }),
      `${stripExtension(file.name)}.doc`
    );
  }

  return (
    <div className="space-y-4">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void extract(f);
          }}
        />
        {loading ? (
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[var(--pl-muted)]" />
        ) : (
          <Upload className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
        )}
        <p className="text-sm font-medium">
          {file ? file.name : "Select a PDF to convert to an editable Word (.doc) file"}
        </p>
      </div>

      {text && (
        <div className="space-y-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--pl-muted)]">
              <FileText className="h-4 w-4" strokeWidth={1.5} />
              Extracted text (editable before export)
            </span>
            <button
              onClick={exportDoc}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-4 text-xs font-medium text-[var(--pl-accent-fg)]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              Download Word (.doc)
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={12}
            className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-3 text-xs leading-relaxed outline-none"
          />
        </div>
      )}
    </div>
  );
}
