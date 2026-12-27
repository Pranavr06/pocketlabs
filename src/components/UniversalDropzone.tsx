"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileUp, Sparkles, X } from "lucide-react";
import { matchToolsForFile, type ToolDefinition } from "@/lib/tools-registry";
import { formatBytes } from "@/lib/format";
import { useFileHandoff } from "@/lib/file-handoff";
import { ToolIcon } from "./ToolIcon";

export function UniversalDropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { setPendingFiles } = useFileHandoff();
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [matchedTools, setMatchedTools] = useState<ToolDefinition[]>([]);

  function inspectFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const arr = Array.from(list);
    setFiles(arr);
    setMatchedTools(matchToolsForFile(arr[0]));
  }

  function openWithTool(slug: string) {
    setPendingFiles(files);
    router.push(`/tools/${slug}`);
  }

  return (
    <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-2 shadow-lg shadow-black/5 dark:shadow-black/30">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          inspectFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition ${
          dragging
            ? "border-emerald-500 bg-emerald-500/10"
            : "border-[var(--pl-border)] bg-[var(--pl-surface-2)]/50 hover:border-emerald-500/40"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => inspectFiles(e.target.files)}
        />
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] text-emerald-500">
          <FileUp className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium">
          Drop anything — PDF, PNG/JPG/WebP, JSON, CSV, MP4, or code
        </p>
        <p className="mt-1 text-xs text-[var(--pl-muted)]">
          Auto-detects file type and passes it straight into the matching tool or pipeline.
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Recommended tools &amp; pipelines ({files.length} file
                {files.length > 1 ? "s" : ""})
              </div>
              <p className="mt-1 truncate text-sm font-medium">
                {files[0].name}{" "}
                <span className="font-normal text-[var(--pl-muted)]">
                  ({formatBytes(files[0].size)})
                </span>
              </p>
            </div>
            <button
              onClick={() => {
                setFiles([]);
                setMatchedTools([]);
              }}
              className="rounded-md p-1 text-[var(--pl-muted)] transition hover:bg-black/10 dark:hover:bg-white/10"
              aria-label="Clear dropped file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {matchedTools.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--pl-muted)]">
              No specialized tool matched this extension. Try ⌘K to browse all 22 tools.
            </p>
          ) : (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {matchedTools.map((tool) => (
                <button
                  key={tool.slug}
                  onClick={() => openWithTool(tool.slug)}
                  className="flex items-center gap-3 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-2.5 text-left transition hover:border-emerald-500/50"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-emerald-500">
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold">{tool.name}</div>
                    <div className="truncate text-[11px] text-[var(--pl-muted)]">
                      Open with file loaded
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--pl-muted)]" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
