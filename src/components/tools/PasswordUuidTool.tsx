"use client";

import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";

function generatePassword(length: number, symbols: boolean): string {
  const base = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const chars = symbols ? `${base}!@#$%^&*()-_=+[]{}?` : base;
  const arr = new Uint32Array(length);
  window.crypto.getRandomValues(arr);
  return Array.from(arr, (x) => chars[x % chars.length]).join("");
}

export function PasswordUuidTool() {
  const [length, setLength] = useState(20);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState(() =>
    typeof window !== "undefined" ? generatePassword(20, true) : ""
  );
  const [uuids, setUuids] = useState<string[]>(() =>
    typeof window !== "undefined"
      ? Array.from({ length: 5 }, () => window.crypto.randomUUID())
      : []
  );

  function refreshPassword() {
    setPassword(generatePassword(length, symbols));
  }

  function refreshUuids() {
    setUuids(Array.from({ length: 5 }, () => window.crypto.randomUUID()));
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
        <h2 className="text-sm font-semibold">Cryptographic Password</h2>
        <div className="flex items-center justify-between rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2.5">
          <code className="truncate font-mono text-sm">{password}</code>
          <button
            onClick={() => void navigator.clipboard.writeText(password)}
            className="p-1 text-[var(--pl-muted)] hover:text-emerald-500"
            aria-label="Copy password"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>

        <label className="block text-xs">
          <span className="mb-1 flex justify-between">
            <span>Length</span>
            <span className="font-mono">{length}</span>
          </span>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => {
              const n = Number(e.target.value);
              setLength(n);
              setPassword(generatePassword(n, symbols));
            }}
            className="w-full accent-emerald-500"
          />
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={symbols}
            onChange={(e) => {
              setSymbols(e.target.checked);
              setPassword(generatePassword(length, e.target.checked));
            }}
            className="accent-emerald-500"
          />
          Include symbols
        </label>

        <button
          onClick={refreshPassword}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Regenerate
        </button>
      </div>

      <div className="space-y-4 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">UUID v4 Batch</h2>
          <button
            onClick={refreshUuids}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] px-2.5 py-1 text-xs"
          >
            <RefreshCw className="h-3 w-3" />
            New 5
          </button>
        </div>
        <div className="space-y-2">
          {uuids.map((id) => (
            <div
              key={id}
              className="flex items-center justify-between rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 font-mono text-xs"
            >
              <span>{id}</span>
              <button
                onClick={() => void navigator.clipboard.writeText(id)}
                className="text-[var(--pl-muted)] hover:text-emerald-500"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
