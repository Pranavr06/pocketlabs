"use client";

import { useEffect, useState } from "react";

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function EncodingHashTool() {
  const [input, setInput] = useState("PocketLabs runs 100% locally.");
  const [hmacKey, setHmacKey] = useState("secret-key");
  const [sha256, setSha256] = useState("");
  const [sha512, setSha512] = useState("");
  const [hmac, setHmac] = useState("");

  useEffect(() => {
    let active = true;
    async function compute() {
      const enc = new TextEncoder().encode(input);
      const h256 = await window.crypto.subtle.digest("SHA-256", enc);
      const h512 = await window.crypto.subtle.digest("SHA-512", enc);

      let hmacHex = "";
      if (hmacKey) {
        const key = await window.crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(hmacKey),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["sign"]
        );
        const sig = await window.crypto.subtle.sign("HMAC", key, enc);
        hmacHex = toHex(sig);
      }

      if (active) {
        setSha256(toHex(h256));
        setSha512(toHex(h512));
        setHmac(hmacHex);
      }
    }
    void compute();
    return () => {
      active = false;
    };
  }, [input, hmacKey]);

  const base64 = (() => {
    try {
      const bytes = new TextEncoder().encode(input);
      return btoa(String.fromCharCode(...bytes));
    } catch {
      return "";
    }
  })();

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-xs">
          <span className="mb-1 block text-[var(--pl-muted)]">Input Text</span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3 font-mono text-xs outline-none"
          />
        </label>
        <label className="block text-xs">
          <span className="mb-1 block text-[var(--pl-muted)]">HMAC-SHA256 Secret Key</span>
          <input
            value={hmacKey}
            onChange={(e) => setHmacKey(e.target.value)}
            className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] px-3 py-2.5 font-mono text-xs outline-none"
          />
        </label>
      </div>

      <div className="space-y-3">
        <OutputRow label="Base64 Encoded" value={base64} />
        <OutputRow label="URL Encoded" value={encodeURIComponent(input)} />
        <OutputRow label="SHA-256 (Web Crypto)" value={sha256} />
        <OutputRow label="SHA-512 (Web Crypto)" value={sha512} />
        <OutputRow label="HMAC-SHA256" value={hmac} />
      </div>
    </div>
  );
}

function OutputRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
        {label}
      </div>
      <div className="break-all font-mono text-xs">{value}</div>
    </div>
  );
}
