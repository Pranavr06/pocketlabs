"use client";

import { useState } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";

type DocKind = "Invoice" | "Receipt" | "Quote / Estimate" | "Simple Bill" | "Expense Report";

interface LineItem {
  id: string;
  desc: string;
  qty: number;
  price: number;
}

export function DocumentBillingTool() {
  const [kind, setKind] = useState<DocKind>("Invoice");
  const [docNumber, setDocNumber] = useState("INV-2026-001");
  const [date, setDate] = useState("30 Dec 2026");
  const [fromName, setFromName] = useState("Pranav R");
  const [toName, setToName] = useState("Client / Department Name");
  const [currency, setCurrency] = useState("₹");
  const [taxPct, setTaxPct] = useState(0);
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", desc: "Project printing & binding", qty: 2, price: 150 },
    { id: "2", desc: "Component kit", qty: 1, price: 650 },
  ]);

  const subtotal = items.reduce((acc, it) => acc + it.qty * it.price, 0);
  const tax = (subtotal * taxPct) / 100;
  const total = subtotal + tax;

  function updateItem(id: string, patch: Partial<LineItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="no-print space-y-4 lg:col-span-5">
        <div className="flex flex-wrap gap-1.5">
          {(["Invoice", "Receipt", "Quote / Estimate", "Simple Bill", "Expense Report"] as DocKind[]).map(
            (k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${
                  kind === k
                    ? "border-[var(--pl-accent)] bg-[var(--pl-surface-2)] font-medium"
                    : "border-[var(--pl-border)] bg-[var(--pl-surface)] text-[var(--pl-muted)]"
                }`}
              >
                {k}
              </button>
            )
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Doc No." value={docNumber} onChange={setDocNumber} />
            <Field label="Date" value={date} onChange={setDate} />
          </div>
          <Field label="From" value={fromName} onChange={setFromName} />
          <Field label="To" value={toName} onChange={setToName} />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Currency symbol" value={currency} onChange={setCurrency} />
            <label className="block">
              <span className="mb-1 block text-[var(--pl-muted)]">Tax (%)</span>
              <input
                type="number"
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 font-mono"
              />
            </label>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[var(--pl-muted)]">Line items</span>
              <button
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { id: String(Date.now()), desc: "New item", qty: 1, price: 0 },
                  ])
                }
                className="inline-flex items-center gap-1 rounded border border-[var(--pl-border)] px-2 py-1"
              >
                <Plus className="h-3 w-3" strokeWidth={1.5} />
                Add
              </button>
            </div>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-12 items-center gap-1.5">
                <input
                  value={it.desc}
                  onChange={(e) => updateItem(it.id, { desc: e.target.value })}
                  className="col-span-6 h-8 rounded border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2"
                />
                <input
                  type="number"
                  value={it.qty}
                  onChange={(e) => updateItem(it.id, { qty: Number(e.target.value) })}
                  className="col-span-2 h-8 rounded border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2 font-mono"
                />
                <input
                  type="number"
                  value={it.price}
                  onChange={(e) => updateItem(it.id, { price: Number(e.target.value) })}
                  className="col-span-3 h-8 rounded border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2 font-mono"
                />
                <button
                  onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}
                  className="col-span-1 flex justify-center text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => window.print()}
            className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--pl-accent)] text-sm font-medium text-[var(--pl-accent-fg)]"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} />
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="lg:col-span-7">
        <article className="print-sheet rounded-xl border border-[var(--pl-border)] bg-white p-8 text-zinc-900 shadow-sm sm:p-10">
          <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{kind}</h2>
              <p className="mt-1 font-mono text-xs text-zinc-600">{docNumber}</p>
            </div>
            <div className="text-right text-xs text-zinc-700">
              <div className="font-semibold text-zinc-900">{date}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-zinc-500">From</div>
              <div className="mt-0.5 font-semibold text-zinc-950">{fromName}</div>
            </div>
            <div>
              <div className="text-zinc-500">To</div>
              <div className="mt-0.5 font-semibold text-zinc-950">{toName}</div>
            </div>
          </div>

          <table className="mt-6 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-300 text-zinc-500">
                <th className="py-2 font-medium">Description</th>
                <th className="py-2 text-right font-medium">Qty</th>
                <th className="py-2 text-right font-medium">Rate</th>
                <th className="py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-zinc-200">
                  <td className="py-2.5">{it.desc}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">{it.qty}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {currency}
                    {it.price.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {currency}
                    {(it.qty * it.price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 ml-auto max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-600">Subtotal</span>
              <span className="font-mono tabular-nums">
                {currency}
                {subtotal.toFixed(2)}
              </span>
            </div>
            {taxPct > 0 && (
              <div className="flex justify-between">
                <span className="text-zinc-600">Tax ({taxPct}%)</span>
                <span className="font-mono tabular-nums">
                  {currency}
                  {tax.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-zinc-900 pt-2 text-sm font-bold">
              <span>Total</span>
              <span className="font-mono tabular-nums">
                {currency}
                {total.toFixed(2)}
              </span>
            </div>
          </div>
        </article>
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
        className="h-9 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 outline-none"
      />
    </label>
  );
}
