"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { downloadBlob } from "@/lib/format";

export function QrGeneratorTool() {
  const [text, setText] = useState("https://github.com/pocketlabs");
  const [darkColor, setDarkColor] = useState("#0f172a");
  const [lightColor, setLightColor] = useState("#ffffff");
  const [pngUrl, setPngUrl] = useState("");
  const [svgMarkup, setSvgMarkup] = useState("");

  useEffect(() => {
    let active = true;
    async function gen() {
      if (!text.trim()) return;
      const url = await QRCode.toDataURL(text, {
        width: 512,
        margin: 2,
        color: { dark: darkColor, light: lightColor },
      });
      const svg = await QRCode.toString(text, {
        type: "svg",
        margin: 2,
        color: { dark: darkColor, light: lightColor },
      });
      if (active) {
        setPngUrl(url);
        setSvgMarkup(svg);
      }
    }
    void gen();
    return () => {
      active = false;
    };
  }, [text, darkColor, lightColor]);

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 md:col-span-6">
        <label className="block text-xs">
          <span className="mb-1.5 block text-[var(--pl-muted)]">URL, Wi-Fi, or Text</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-3 text-xs outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] p-2.5">
            <span>Foreground</span>
            <input
              type="color"
              value={darkColor}
              onChange={(e) => setDarkColor(e.target.value)}
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] p-2.5">
            <span>Background</span>
            <input
              type="color"
              value={lightColor}
              onChange={(e) => setLightColor(e.target.value)}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            disabled={!pngUrl}
            onClick={async () => {
              const res = await fetch(pngUrl);
              downloadBlob(await res.blob(), "pocketlabs-qr.png");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
          <button
            disabled={!svgMarkup}
            onClick={() =>
              downloadBlob(
                new Blob([svgMarkup], { type: "image/svg+xml" }),
                "pocketlabs-qr.svg"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            Download SVG
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 md:col-span-6">
        {pngUrl && (
          <img
            src={pngUrl}
            alt="Generated QR code"
            className="h-60 w-60 rounded-xl border border-[var(--pl-border)] bg-white p-2"
          />
        )}
      </div>
    </div>
  );
}
