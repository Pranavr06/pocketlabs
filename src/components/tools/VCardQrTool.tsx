"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { downloadBlob } from "@/lib/format";

export function VCardQrTool() {
  const [name, setName] = useState("Pranav R");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [email, setEmail] = useState("student@example.edu");
  const [org, setOrg] = useState("Engineering College");
  const [website, setWebsite] = useState("https://example.com");
  const [pngUrl, setPngUrl] = useState("");
  const [svgMarkup, setSvgMarkup] = useState("");

  useEffect(() => {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${name}`,
      `ORG:${org}`,
      `TEL:${phone}`,
      `EMAIL:${email}`,
      website ? `URL:${website}` : "",
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");

    let active = true;
    async function gen() {
      const url = await QRCode.toDataURL(vcard, { width: 512, margin: 2 });
      const svg = await QRCode.toString(vcard, { type: "svg", margin: 2 });
      if (active) {
        setPngUrl(url);
        setSvgMarkup(svg);
      }
    }
    void gen();
    return () => {
      active = false;
    };
  }, [name, phone, email, org, website]);

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 text-xs md:col-span-6">
        <Field label="Full name" value={name} onChange={setName} />
        <Field label="Phone" value={phone} onChange={setPhone} />
        <Field label="Email" value={email} onChange={setEmail} />
        <Field label="College / Organization" value={org} onChange={setOrg} />
        <Field label="Website / Portfolio (optional)" value={website} onChange={setWebsite} />

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            disabled={!pngUrl}
            onClick={async () => {
              const res = await fetch(pngUrl);
              downloadBlob(await res.blob(), "contact-vcard-qr.png");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-4 font-medium text-[var(--pl-accent-fg)]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            Download PNG
          </button>
          <button
            disabled={!svgMarkup}
            onClick={() =>
              downloadBlob(
                new Blob([svgMarkup], { type: "image/svg+xml" }),
                "contact-vcard-qr.svg"
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-4 font-medium"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            Download SVG
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 md:col-span-6">
        {pngUrl && (
          <img
            src={pngUrl}
            alt="Contact vCard QR code"
            className="h-60 w-60 rounded-lg border border-[var(--pl-border)] bg-white p-2"
          />
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[var(--pl-muted)]">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 outline-none"
      />
    </label>
  );
}
