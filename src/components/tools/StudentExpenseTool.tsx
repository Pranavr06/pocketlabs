"use client";

import { useEffect, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { downloadBlob } from "@/lib/format";

interface ExpenseRow {
  id: string;
  label: string;
  category: string;
  amount: number;
}

const STORAGE_KEY = "pocketlabs:student-expenses";

const DEFAULT_ROWS: ExpenseRow[] = [
  { id: "1", label: "Hostel / PG Rent", category: "Housing", amount: 5500 },
  { id: "2", label: "Mess & Food", category: "Food", amount: 3000 },
  { id: "3", label: "Bus / Metro Pass", category: "Travel", amount: 600 },
  { id: "4", label: "Printing & Notes", category: "Study", amount: 350 },
];

export function StudentExpenseTool() {
  const [income, setIncome] = useState(12000);
  const [rows, setRows] = useState<ExpenseRow[]>(DEFAULT_ROWS);
  const [currency, setCurrency] = useState("₹");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { income?: number; rows?: ExpenseRow[] };
        if (typeof parsed.income === "number") setIncome(parsed.income);
        if (Array.isArray(parsed.rows)) setRows(parsed.rows);
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ income, rows }));
    } catch {
      // ignore quota errors
    }
  }, [income, rows]);

  const totalExpense = rows.reduce((acc, r) => acc + r.amount, 0);
  const balance = income - totalExpense;
  const savingsPct = income > 0 ? ((balance / income) * 100).toFixed(1) : "0.0";

  function exportCsv() {
    const lines = [
      "Item,Category,Amount",
      ...rows.map((r) => `"${r.label}","${r.category}",${r.amount}`),
      `Total Expense,,${totalExpense}`,
      `Monthly Allowance/Income,,${income}`,
      `Remaining Balance,,${balance}`,
    ];
    downloadBlob(
      new Blob([lines.join("\n")], { type: "text/csv" }),
      "student-monthly-expenses.csv"
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="text-xs text-[var(--pl-muted)]">Monthly income</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums">
            {currency}
            {income.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="text-xs text-[var(--pl-muted)]">Total expenses</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums">
            {currency}
            {totalExpense.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="text-xs text-[var(--pl-muted)]">Balance</div>
          <div
            className={`mt-1 font-mono text-2xl font-medium tabular-nums ${
              balance >= 0 ? "text-[var(--pl-accent)]" : "text-rose-500"
            }`}
          >
            {currency}
            {balance.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="text-xs text-[var(--pl-muted)]">Savings rate</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums">
            {savingsPct}%
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-end gap-3 text-xs">
            <label className="block">
              <span className="mb-1 block text-[var(--pl-muted)]">Monthly allowance / income</span>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(Number(e.target.value))}
                className="h-9 w-40 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[var(--pl-muted)]">Currency</span>
              <input
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="h-9 w-16 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() =>
                setRows((p) => [
                  ...p,
                  { id: String(Date.now()), label: "New expense", category: "Other", amount: 0 },
                ])
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 text-xs font-medium"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add expense
            </button>
            <button
              onClick={exportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-3.5 text-xs font-medium text-[var(--pl-accent-fg)]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="grid grid-cols-12 items-center gap-2 text-xs">
              <input
                value={r.label}
                onChange={(e) =>
                  setRows((p) => p.map((x) => (x.id === r.id ? { ...x, label: e.target.value } : x)))
                }
                className="col-span-5 h-9 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3"
              />
              <select
                value={r.category}
                onChange={(e) =>
                  setRows((p) => p.map((x) => (x.id === r.id ? { ...x, category: e.target.value } : x)))
                }
                className="col-span-3 h-9 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2"
              >
                {["Housing", "Food", "Travel", "Study", "Bills", "Fun", "Other"].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={r.amount}
                onChange={(e) =>
                  setRows((p) =>
                    p.map((x) => (x.id === r.id ? { ...x, amount: Number(e.target.value) } : x))
                  )
                }
                className="col-span-3 h-9 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 font-mono"
              />
              <button
                onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))}
                className="col-span-1 flex justify-center text-rose-500"
                aria-label="Delete expense"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--pl-subtle)]">
          Saved automatically in your browser (localStorage). Nothing is uploaded.
        </p>
      </div>
    </div>
  );
}
