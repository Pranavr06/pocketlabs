"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Film, Loader2, Play, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

type VideoPreset = "discord-8mb" | "github-10mb" | "gif-readme";

export function VideoGifTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<VideoPreset>("discord-8mb");
  const [status, setStatus] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && handed[0].type.startsWith("video/")) {
      setFile(handed[0]);
    }
  }, [consumePendingFiles]);

  async function processVideo() {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setOutputBlob(null);
    setProgress(0);

    try {
      setStatus("Loading ffmpeg.wasm core locally...");
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { fetchFile, toBlobURL } = await import("@ffmpeg/util");

      const ffmpeg = new FFmpeg();
      ffmpeg.on("progress", (ev) => {
        setProgress(Math.min(100, Math.round(ev.progress * 100)));
      });

      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
      });

      const inputExt = file.name.split(".").pop() || "mp4";
      const inName = `input.${inputExt}`;
      await ffmpeg.writeFile(inName, await fetchFile(file));

      setStatus("Transcoding locally in WebAssembly...");

      if (preset === "gif-readme") {
        await ffmpeg.exec([
          "-i",
          inName,
          "-vf",
          "fps=12,scale=720:-1:flags=lanczos",
          "output.gif",
        ]);
        const data = (await ffmpeg.readFile("output.gif")) as Uint8Array;
        setOutputBlob(new Blob([data as BlobPart], { type: "image/gif" }));
        setOutputName(`${stripExtension(file.name)}.gif`);
      } else {
        const crf = preset === "discord-8mb" ? "30" : "27";
        await ffmpeg.exec([
          "-i",
          inName,
          "-vcodec",
          "libx264",
          "-crf",
          crf,
          "-preset",
          "veryfast",
          "-vf",
          "scale='min(1280,iw)':-2",
          "-acodec",
          "aac",
          "-b:a",
          "96k",
          "output.mp4",
        ]);
        const data = (await ffmpeg.readFile("output.mp4")) as Uint8Array;
        setOutputBlob(new Blob([data as BlobPart], { type: "video/mp4" }));
        setOutputName(`${stripExtension(file.name)}-${preset}.mp4`);
      }
      setStatus("Done!");
    } catch (err) {
      setError(
        err instanceof Error
          ? `ffmpeg.wasm error: ${err.message}. (Requires browser WASM support and initial @ffmpeg/core fetch.)`
          : "Video processing failed."
      );
      setStatus(null);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) setFile(f);
        }}
        className="cursor-pointer rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)]/60 p-8 text-center transition hover:border-emerald-500/50"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setFile(f);
          }}
        />
        <Film className="mx-auto mb-2.5 h-6 w-6 text-emerald-500" />
        <p className="text-sm font-medium">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Drop a demo video (.mp4, .mov, .webm)"}
        </p>
        <p className="mt-1 text-xs text-[var(--pl-muted)]">
          Runs locally via @ffmpeg/ffmpeg WebAssembly.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            {
              id: "discord-8mb",
              title: "Shrink for Discord (<8MB)",
              sub: "720p H.264 CRF 30",
            },
            {
              id: "github-10mb",
              title: "Shrink for GitHub (<10MB)",
              sub: "720p H.264 CRF 27",
            },
            {
              id: "gif-readme",
              title: "README GIF Maker",
              sub: "12 fps · 720px Lanczos",
            },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            onClick={() => setPreset(opt.id)}
            className={`rounded-xl border p-3.5 text-left transition ${
              preset === opt.id
                ? "border-emerald-500/50 bg-emerald-500/12"
                : "border-[var(--pl-border)] bg-[var(--pl-surface-2)]"
            }`}
          >
            <div className="text-xs font-semibold">{opt.title}</div>
            <div className="mt-0.5 text-[11px] text-[var(--pl-muted)]">{opt.sub}</div>
          </button>
        ))}
      </div>

      {status && (
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span>{status}</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--pl-surface-2)]">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          disabled={!file || processing}
          onClick={() => void processVideo()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
        >
          {processing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Run WASM Transcode
        </button>

        {outputBlob && (
          <button
            onClick={() => downloadBlob(outputBlob, outputName)}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-200"
          >
            <Download className="h-4 w-4" />
            Download {outputName} ({formatBytes(outputBlob.size)})
          </button>
        )}
      </div>
    </div>
  );
}
