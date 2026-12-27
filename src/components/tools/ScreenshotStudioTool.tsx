"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Frame, Upload } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";
import { downloadBlob, stripExtension } from "@/lib/format";

const GRADIENTS = [
  { name: "Emerald", from: "#064e3b", to: "#0f766e" },
  { name: "Indigo", from: "#1e1b4b", to: "#4338ca" },
  { name: "Sunset", from: "#7c2d12", to: "#be185d" },
  { name: "Slate", from: "#0f172a", to: "#334155" },
];

export function ScreenshotStudioTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [file, setFile] = useState<File | null>(null);
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(14);
  const [gradIdx, setGradIdx] = useState(0);
  const [showChrome, setShowChrome] = useState(true);

  async function load(next: File) {
    setFile(next);
    setBitmap(await createImageBitmap(next));
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0] && handed[0].type.startsWith("image/")) void load(handed[0]);
  }, [consumePendingFiles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bitmap) return;
    const chromeH = showChrome ? 34 : 0;
    canvas.width = bitmap.width + padding * 2;
    canvas.height = bitmap.height + padding * 2 + chromeH;
    const ctx = canvas.getContext("2d")!;

    const g = GRADIENTS[gradIdx];
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, g.from);
    grad.addColorStop(1, g.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.beginPath();
    ctx.roundRect(padding, padding, bitmap.width, bitmap.height + chromeH, radius);
    ctx.fillStyle = "#18181b";
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padding, padding, bitmap.width, bitmap.height + chromeH, radius);
    ctx.clip();

    if (showChrome) {
      ctx.fillStyle = "#1f2430";
      ctx.fillRect(padding, padding, bitmap.width, chromeH);
      const dots = ["#ef4444", "#f59e0b", "#10b981"];
      dots.forEach((color, idx) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(padding + 18 + idx * 18, padding + chromeH / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.drawImage(bitmap, padding, padding + chromeH);
    ctx.restore();
  }, [bitmap, padding, radius, gradIdx, showChrome]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-4">
        <button
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)] py-4 text-xs font-medium"
        >
          <Upload className="h-4 w-4 text-emerald-500" />
          {file ? file.name : "Upload Screenshot"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f);
          }}
        />

        <div className="grid grid-cols-2 gap-2">
          {GRADIENTS.map((g, i) => (
            <button
              key={g.name}
              onClick={() => setGradIdx(i)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                gradIdx === i ? "border-emerald-500" : "border-[var(--pl-border)]"
              }`}
              style={{
                background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
                color: "#fff",
              }}
            >
              {g.name}
            </button>
          ))}
        </div>

        <label className="block text-xs">
          <span className="mb-1 flex justify-between">
            <span>Padding</span>
            <span className="font-mono">{padding}px</span>
          </span>
          <input
            type="range"
            min={16}
            max={120}
            value={padding}
            onChange={(e) => setPadding(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </label>

        <label className="block text-xs">
          <span className="mb-1 flex justify-between">
            <span>Corner Radius</span>
            <span className="font-mono">{radius}px</span>
          </span>
          <input
            type="range"
            min={0}
            max={32}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showChrome}
            onChange={(e) => setShowChrome(e.target.checked)}
            className="accent-emerald-500"
          />
          Show macOS window bar
        </label>

        <button
          disabled={!bitmap}
          onClick={() =>
            canvasRef.current?.toBlob((b) => {
              if (b && file) downloadBlob(b, `${stripExtension(file.name)}-studio.png`);
            }, "image/png")
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Export PNG
        </button>
      </div>

      <div className="flex min-h-[340px] items-center justify-center overflow-auto rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4 lg:col-span-8">
        {bitmap ? (
          <canvas ref={canvasRef} className="max-h-[68vh] w-auto rounded shadow-xl" />
        ) : (
          <div className="text-center text-xs text-[var(--pl-muted)]">
            <Frame className="mx-auto mb-2 h-7 w-7" />
            Framed screenshot preview
          </div>
        )}
      </div>
    </div>
  );
}
