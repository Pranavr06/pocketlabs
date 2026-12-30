"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Upload, Volume2 } from "lucide-react";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/format";

function bufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const dataSize = buffer.length * numChannels * 2;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);
  const ws = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  ws(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  ws(8, "WAVE");
  ws(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  ws(36, "data");
  view.setUint32(40, dataSize, true);

  let off = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: "audio/wav" });
}

export function VideoToAudioTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [working, setWorking] = useState(false);
  const [wavBlob, setWavBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function extract(f: File) {
    setFile(f);
    setWavBlob(null);
    setError(null);
    setWorking(true);
    try {
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
      const wav = bufferToWav(decoded);
      setWavBlob(wav);
      await ctx.close();
    } catch {
      setError("Could not decode the audio track directly in this browser. Try an MP4/WebM with AAC/Opus audio.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
      <div
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-bg)] p-8 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void extract(f);
          }}
        />
        {working ? (
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[var(--pl-muted)]" />
        ) : (
          <Volume2 className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
        )}
        <p className="text-sm font-medium">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Select a video to extract its audio as WAV"}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {error}
        </div>
      )}

      {wavBlob && file && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-4">
          <div className="text-xs">
            <div className="font-medium">Audio extracted</div>
            <div className="font-mono text-[var(--pl-subtle)]">{formatBytes(wavBlob.size)} WAV</div>
          </div>
          <button
            onClick={() => downloadBlob(wavBlob, `${stripExtension(file.name)}.wav`)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-4 text-xs font-medium text-[var(--pl-accent-fg)]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            Download WAV
          </button>
        </div>
      )}

      {!file && (
        <div className="flex items-center gap-2 text-xs text-[var(--pl-subtle)]">
          <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
          Processed locally using the Web Audio API
        </div>
      )}
    </div>
  );
}
