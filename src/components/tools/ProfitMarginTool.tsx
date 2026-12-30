"use client";

import { useState } from "react";

export function ProfitMarginTool() {
  const [cost, setCost] = useState(500);
  const [sell, setSell] = useState(750);
  const [qty, setQty] = useState(1);

  const revenue = sell * qty;
  const totalCost = cost * qty;
  const profit = revenue - totalCost;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const markup = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5 md:col-span-5">
        <Num label="Cost price (per unit)" value={cost} onChange={setCost} />
        <Num label="Selling price (per unit)" value={sell} onChange={setSell} />
        <Num label="Quantity" value={qty} onChange={setQty} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3 md:col-span-7">
        <Card label="Profit" value={profit.toFixed(2)} positive={profit >= 0} />
        <Card label="Profit margin" value={`${margin.toFixed(1)}%`} positive={margin >= 0} />
        <Card label="Markup" value={`${markup.toFixed(1)}%`} positive={markup >= 0} />
        <Card label="Total cost" value={totalCost.toFixed(2)} positive />
        <Card label="Total revenue" value={revenue.toFixed(2)} positive />
      </div>
    </div>
  );
}

function Num({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block text-xs">
      <span className="mb-1 block text-[var(--pl-muted)]">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-10 w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono text-sm outline-none focus:border-[var(--pl-accent)]"
      />
    </label>
  );
}

function Card({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
      <div className="text-xs text-[var(--pl-muted)]">{label}</div>
      <div
        className={`mt-1 font-mono text-2xl font-medium tabular-nums ${
          positive ? "" : "text-rose-500"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
