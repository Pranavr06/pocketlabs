"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileUp, ShieldCheck, X } from "lucide-react";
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
    <div className="rounded-2xl border border-black/10 bg-white p-2.5 text-[#0B221B] shadow-2xl shadow-black/25 transition-colors duration-300 dark:border-white/12 dark:bg-[#0B261D] dark:text-[#F4F7F5]">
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
        className={`flex min-h-[248px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          dragging
            ? "border-[#F28C28] bg-[#F28C28]/10"
            : "border-[#0F5C45]/25 bg-[#F7F6F2] hover:border-[#0F5C45]/55 hover:bg-[#EFEDE7] dark:border-white/15 dark:bg-[#071913] dark:hover:border-[#F28C28]/50 dark:hover:bg-[#113529]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => inspectFiles(e.target.files)}
        />
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F5C45] text-white dark:bg-[#F28C28] dark:text-[#071913]">
          <FileUp className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <p className="text-base font-semibold tracking-tight text-[#0B221B] dark:text-white">
          Drop any file to start instantly
        </p>
        <p className="mt-1.5 font-mono text-xs text-[#3D524B] dark:text-[#B2C5BE]">
          .pdf · .png · .jpg · .webp · .mp4 · .mp3 · .zip
        </p>
        <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0F5C45]/10 px-3 py-1 text-[11px] font-medium text-[#0F5C45] dark:bg-white/10 dark:text-[#F28C28]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          Processed privately on your device
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-2.5 rounded-xl border border-[#0F5C45]/15 bg-[#F7F6F2] p-3.5 dark:border-white/12 dark:bg-[#071913]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0B221B] dark:text-white">
                {files[0].name}{" "}
                <span className="font-mono text-xs font-normal text-[#3D524B] dark:text-[#B2C5BE]">
                  {formatBytes(files[0].size)}
                  {files.length > 1 ? ` · +${files.length - 1}` : ""}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#3D524B] dark:text-[#B2C5BE]">
                Open directly in a matching tool
              </p>
            </div>
            <button
              onClick={() => {
                setFiles([]);
                setMatchedTools([]);
              }}
              className="rounded-md p-1 text-[#3D524B] transition-colors hover:bg-black/5 hover:text-[#0B221B] dark:text-[#B2C5BE] dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Clear dropped file"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          {matchedTools.length === 0 ? (
            <p className="mt-3 text-xs text-[#3D524B] dark:text-[#B2C5BE]">
              No direct match found. Press ⌘K to browse all tools
            </p>
          ) : (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {matchedTools.map((tool) => (
                <button
                  key={tool.slug}
                  onClick={() => openWithTool(tool.slug)}
                  className="flex items-center gap-3 rounded-lg border border-[#0F5C45]/15 bg-white px-3 py-2 text-left transition-colors duration-200 hover:border-[#F28C28] dark:border-white/12 dark:bg-[#0B261D]"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F5C45]/10 text-[#0F5C45] dark:bg-white/10 dark:text-[#F28C28]">
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0B221B] dark:text-white">
                    {tool.shortName}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#F28C28]" strokeWidth={2} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
