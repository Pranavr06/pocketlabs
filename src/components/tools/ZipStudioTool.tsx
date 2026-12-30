"use client";

import { useRef, useState } from "react";
import JSZip from "jszip";
import { Archive, Download, FileArchive, Trash2, Upload } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/format";

interface ZipEntryItem {
  name: string;
  size: number;
  entry: JSZip.JSZipObject;
}

export function ZipStudioTool() {
  const [tab, setTab] = useState<"extract" | "create">("extract");
  const extractRef = useRef<HTMLInputElement>(null);
  const createRef = useRef<HTMLInputElement>(null);
  const [zipName, setZipName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ZipEntryItem[]>([]);
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function loadZip(file: File) {
    setError(null);
    setEntries([]);
    setZipName(file.name);
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const list: ZipEntryItem[] = [];
      zip.forEach((relativePath, entry) => {
        if (!entry.dir) {
          list.push({ name: relativePath, size: 0, entry });
        }
      });
      setEntries(list);
      if (list.length === 0) {
        setError("This ZIP archive is valid, but contains no files to extract.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to read archive.";
      setError(
        `Could not open "${file.name}". It may be corrupted, password-protected, or not a standard ZIP file. (${msg})`
      );
      setZipName(null);
    }
  }

  async function downloadEntry(item: ZipEntryItem) {
    setError(null);
    try {
      const blob = await item.entry.async("blob");
      const fileName = item.name.split("/").pop() || item.name;
      downloadBlob(blob, fileName);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not extract "${item.name}": ${err.message}`
          : `Could not extract "${item.name}".`
      );
    }
  }

  async function buildZip() {
    if (filesToZip.length === 0) return;
    setError(null);
    try {
      const zip = new JSZip();
      for (const f of filesToZip) {
        zip.file(f.name, f);
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, "pocketlabs-archive.zip");
    } catch (err) {
      setError(
        err instanceof Error ? `Failed to create ZIP: ${err.message}` : "Failed to create ZIP."
      );
    }
  }

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] p-0.5 text-xs">
        <button
          onClick={() => {
            setTab("extract");
            setError(null);
          }}
          className={`rounded-md px-3.5 py-1.5 font-medium ${
            tab === "extract"
              ? "bg-[var(--pl-accent)] text-[var(--pl-accent-fg)]"
              : "text-[var(--pl-muted)]"
          }`}
        >
          Extract ZIP
        </button>
        <button
          onClick={() => {
            setTab("create");
            setError(null);
          }}
          className={`rounded-md px-3.5 py-1.5 font-medium ${
            tab === "create"
              ? "bg-[var(--pl-accent)] text-[var(--pl-accent-fg)]"
              : "text-[var(--pl-muted)]"
          }`}
        >
          Create / Bundle ZIP
        </button>
      </div>

      {tab === "extract" ? (
        <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
          <div
            onClick={() => extractRef.current?.click()}
            className="cursor-pointer rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-bg)] p-8 text-center"
          >
            <input
              ref={extractRef}
              type="file"
              accept=".zip,application/zip"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void loadZip(f);
              }}
            />
            <FileArchive className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
            <p className="text-sm font-medium">
              {zipName ? `${zipName} (${entries.length} files)` : "Open a .zip file to browse & extract"}
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          {entries.length > 0 && (
            <div className="max-h-72 space-y-1.5 overflow-y-auto">
              {entries.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-mono">{item.name}</span>
                  <button
                    onClick={() => void downloadEntry(item)}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2.5 py-1 text-[11px]"
                  >
                    <Download className="h-3 w-3" strokeWidth={1.5} />
                    Extract
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
          <div
            onClick={() => createRef.current?.click()}
            className="cursor-pointer rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-bg)] p-8 text-center"
          >
            <input
              ref={createRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  setFilesToZip((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
              }}
            />
            <Upload className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
            <p className="text-sm font-medium">Add files to pack into a .zip archive</p>
          </div>

          {filesToZip.map((f, idx) => (
            <div
              key={`${f.name}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs"
            >
              <span className="truncate">
                {f.name} ({formatBytes(f.size)})
              </span>
              <button
                onClick={() => setFilesToZip((p) => p.filter((_, i) => i !== idx))}
                className="text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          ))}

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            disabled={filesToZip.length === 0}
            onClick={() => void buildZip()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--pl-accent)] px-5 text-sm font-medium text-[var(--pl-accent-fg)] disabled:opacity-40"
          >
            <Archive className="h-4 w-4" strokeWidth={1.5} />
            Download ZIP ({filesToZip.length})
          </button>
        </div>
      )}
    </div>
  );
}
