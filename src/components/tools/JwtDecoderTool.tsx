"use client";

import { useMemo, useState } from "react";

function decodeBase64Url(segment: string): string {
  const padded = segment.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    segment.length + ((4 - (segment.length % 4)) % 4),
    "="
  );
  const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function JwtDecoderTool() {
  const [token, setToken] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlBvY2tldExhYiBVc2VyIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDB9.signature"
  );

  const decoded = useMemo(() => {
    const parts = token.trim().split(".");
    if (parts.length < 2) return { error: "JWT must have at least header and payload." };
    try {
      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      const exp = typeof payload.exp === "number" ? payload.exp * 1000 : null;
      return {
        header: JSON.stringify(header, null, 2),
        payload: JSON.stringify(payload, null, 2),
        expDate: exp ? new Date(exp).toISOString() : null,
        expired: exp ? Date.now() > exp : false,
      };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Invalid JWT encoding." };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <textarea
        value={token}
        onChange={(e) => setToken(e.target.value)}
        rows={4}
        placeholder="Paste JWT here..."
        className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5 font-mono text-xs outline-none focus:border-emerald-500/50"
      />

      {"error" in decoded ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
          {decoded.error}
        </div>
      ) : (
        <div className="space-y-4">
          {decoded.expDate && (
            <div
              className={`rounded-xl border p-3 text-xs ${
                decoded.expired
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              }`}
            >
              Expiration: <span className="font-mono">{decoded.expDate}</span> (
              {decoded.expired ? "Expired" : "Active"})
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                Header
              </h2>
              <pre className="overflow-auto font-mono text-xs">{decoded.header}</pre>
            </div>
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                Payload
              </h2>
              <pre className="overflow-auto font-mono text-xs">{decoded.payload}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
