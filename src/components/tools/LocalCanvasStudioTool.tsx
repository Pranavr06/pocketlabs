"use client";

import { useEffect, useRef, useState } from "react";
import { Download, LayoutTemplate, Upload } from "lucide-react";
import { downloadBlob } from "@/lib/format";

const TEMPLATES = [
  { id: "ig", label: "Instagram Post", w: 1080, h: 1080, bg: "#0f766e", title: "College Tech Fest 2026", sub: "Register by Friday · Main Auditorium" },
  { id: "yt", label: "YouTube Thumbnail", w: 1280, h: 720, bg: "#18181b", title: "How I Built My Project", sub: "Step-by-step student guide" },
  { id: "cert", label: "Certificate", w: 1200, h: 850, bg: "#fafaf9", title: "Certificate of Participation", sub: "Awarded to Student Name · 2026" },
  { id: "poster", label: "Event Poster", w: 900, h: 1200, bg: "#1e293b", title: "Annual Hackathon", sub: "24 Hours · Open to All Branches" },
];

export function LocalCanvasStudioTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [templateIdx, setTemplateIdx] = useState(0);
  const [title, setTitle] = useState(TEMPLATES[0].title);
  const [subtitle, setSubtitle] = useState(TEMPLATES[0].sub);
  const [bgColor, setBgColor] = useState(TEMPLATES[0].bg);
  const [textColor, setTextColor] = useState("#ffffff");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);

  const tpl = TEMPLATES[templateIdx];

  function selectTemplate(i: number) {
    setTemplateIdx(i);
    setTitle(TEMPLATES[i].title);
    setSubtitle(TEMPLATES[i].sub);
    setBgColor(TEMPLATES[i].bg);
    setTextColor(TEMPLATES[i].id === "cert" ? "#18181b" : "#ffffff");
  }

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = tpl.w;
    c.height = tpl.h;
    const ctx = c.getContext("2d")!;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);

    if (bitmap) {
      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%)`;
      const scale = Math.max(c.width / bitmap.width, c.height / bitmap.height);
      const dw = bitmap.width * scale;
      const dh = bitmap.height * scale;
      ctx.globalAlpha = 0.55;
      ctx.drawImage(bitmap, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    if (tpl.id === "cert") {
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 18;
      ctx.strokeRect(42, 42, c.width - 84, c.height - 84);
    }

    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.font = `600 ${Math.round(c.width * 0.068)}px Inter, sans-serif`;
    ctx.fillText(title, c.width / 2, c.height * 0.46, c.width - 120);

    ctx.font = `400 ${Math.round(c.width * 0.03)}px Inter, sans-serif`;
    ctx.fillText(subtitle, c.width / 2, c.height * 0.56, c.width - 140);
  }, [tpl, title, subtitle, bgColor, textColor, bitmap, brightness, contrast, grayscale]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 lg:col-span-5">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--pl-muted)]">
          <LayoutTemplate className="h-4 w-4" strokeWidth={1.5} />
          Templates
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATES.map((t, i) => (
            <button
              key={t.id}
              onClick={() => selectTemplate(i)}
              className={`rounded-lg border px-2.5 py-2 text-xs ${
                templateIdx === i
                  ? "border-[var(--pl-accent)] bg-[var(--pl-surface-2)] font-medium"
                  : "border-[var(--pl-border)] text-[var(--pl-muted)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <label className="block text-xs">
          <span className="mb-1 block text-[var(--pl-muted)]">Headline</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3"
          />
        </label>

        <label className="block text-xs">
          <span className="mb-1 block text-[var(--pl-muted)]">Subtitle</span>
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3"
          />
        </label>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] px-3 py-2">
            <span>Background</span>
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] px-3 py-2">
            <span>Text</span>
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} />
          </label>
        </div>

        <button
          onClick={() => inputRef.current?.click()}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-xs font-medium"
        >
          <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
          {bitmap ? "Replace background photo" : "Add background photo"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setBitmap(await createImageBitmap(f));
          }}
        />

        {bitmap && (
          <div className="space-y-2 text-xs">
            <Slider label="Brightness" value={brightness} min={40} max={180} onChange={setBrightness} />
            <Slider label="Contrast" value={contrast} min={40} max={180} onChange={setContrast} />
            <Slider label="Grayscale" value={grayscale} min={0} max={100} onChange={setGrayscale} />
          </div>
        )}

        <button
          onClick={() =>
            canvasRef.current?.toBlob((b) => {
              if (b) downloadBlob(b, `pocketlabs-${tpl.id}.png`);
            }, "image/png")
          }
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--pl-accent)] text-sm font-medium text-[var(--pl-accent-fg)]"
        >
          <Download className="h-4 w-4" strokeWidth={1.5} />
          Download PNG
        </button>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4 lg:col-span-7">
        <canvas ref={canvasRef} className="max-h-[65vh] max-w-full rounded-lg shadow" />
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex justify-between text-[var(--pl-muted)]">
        <span>{label}</span>
        <span className="font-mono">{value}%</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--pl-accent)]"
      />
    </label>
  );
}
