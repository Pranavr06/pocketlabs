"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Music, Upload } from "lucide-react";
import { downloadBlob, stripExtension } from "@/lib/format";

function encodeWav(buffer: AudioBuffer, gain = 1): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataSize = length * numChannels * bytesPerSample;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i] * gain));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: "audio/wav" });
}

export function AudioEditorTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(10);
  const [volumePct, setVolumePct] = useState(100);
  const [working, setWorking] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadAudio(f: File) {
    setError(null);
    setFile(f);
    setAudioUrl(URL.createObjectURL(f));
    try {
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
      setAudioBuffer(decoded);
      setStartSec(0);
      setEndSec(Math.round(decoded.duration * 10) / 10);
      await ctx.close();
    } catch {
      setError("Could not decode this audio format in your browser. Try MP3, WAV, or M4A.");
    }
  }

  async function exportTrimmed() {
    if (!audioBuffer || !file) return;
    setWorking(true);
    try {
      const s = Math.max(0, Math.min(startSec, audioBuffer.duration - 0.1));
      const e = Math.max(s + 0.1, Math.min(endSec, audioBuffer.duration));
      const frameCount = Math.max(1, Math.floor((e - s) * audioBuffer.sampleRate));
      const startFrame = Math.floor(s * audioBuffer.sampleRate);

      const offCtx = new OfflineAudioContext(
        audioBuffer.numberOfChannels,
        frameCount,
        audioBuffer.sampleRate
      );
      const outBuf = offCtx.createBuffer(
        audioBuffer.numberOfChannels,
        frameCount,
        audioBuffer.sampleRate
      );
      for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
        outBuf.copyToChannel(
          audioBuffer.getChannelData(ch).subarray(startFrame, startFrame + frameCount),
          ch
        );
      }
      const wav = encodeWav(outBuf, volumePct / 100);
      downloadBlob(wav, `${stripExtension(file.name)}-edited.wav`);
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
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadAudio(f);
          }}
        />
        <Music className="mx-auto mb-2 h-5 w-5 text-[var(--pl-muted)]" strokeWidth={1.5} />
        <p className="text-sm font-medium">
          {file ? file.name : "Select an audio file (MP3, WAV, M4A, OGG)"}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {error}
        </div>
      )}

      {audioBuffer && (
        <div className="space-y-4">
          {audioUrl && <audio src={audioUrl} controls className="w-full" />}
          <div className="grid gap-4 sm:grid-cols-3 text-xs">
            <label className="block">
              <span className="mb-1 block text-[var(--pl-muted)]">Start (seconds)</span>
              <input
                type="number"
                step={0.1}
                min={0}
                max={audioBuffer.duration}
                value={startSec}
                onChange={(e) => setStartSec(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[var(--pl-muted)]">
                End (max {audioBuffer.duration.toFixed(1)}s)
              </span>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={audioBuffer.duration}
                value={endSec}
                onChange={(e) => setEndSec(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
              />
            </label>
            <label className="block">
              <span className="mb-1 flex justify-between text-[var(--pl-muted)]">
                <span>Volume</span>
                <span className="font-mono">{volumePct}%</span>
              </span>
              <input
                type="range"
                min={10}
                max={200}
                value={volumePct}
                onChange={(e) => setVolumePct(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--pl-accent)]"
              />
            </label>
          </div>

          <button
            disabled={working}
            onClick={() => void exportTrimmed()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--pl-accent)] px-5 text-sm font-medium text-[var(--pl-accent-fg)]"
          >
            {working ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" strokeWidth={1.5} />}
            Export trimmed WAV
          </button>
        </div>
      )}
    </div>
  );
}
