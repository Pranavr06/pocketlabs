"use client";

import { useState } from "react";
import { Printer, RotateCcw } from "lucide-react";

type LetterMode = "formal" | "informal";

interface LetterState {
  senderName: string;
  senderAddress: string;
  date: string;
  recipientName: string;
  recipientAddress: string;
  subject: string;
  salutation: string;
  body: string;
  closing: string;
}

const FORMAL_PRESET: LetterState = {
  senderName: "Pranav R",
  senderAddress: "Room 204, Engineering Hostel\nBengaluru, KA 560001",
  date: "30 December 2026",
  recipientName: "The Head of Department\nDepartment of Computer Science",
  recipientAddress: "ABC Institute of Technology\nBengaluru, KA 560001",
  subject: "Request for Leave of Absence for Technical Symposium",
  salutation: "Respected Sir / Madam,",
  body: "I am writing to formally request leave of absence from 4 January 2027 to 6 January 2027 as I have been selected to represent our college at the National Student Project Symposium.\n\nI have already informed my subject instructors and will complete all missed lab assignments upon my return. Kindly grant me permission to attend the event.",
  closing: "Yours sincerely,",
};

const INFORMAL_PRESET: LetterState = {
  senderName: "Pranav",
  senderAddress: "Bengaluru",
  date: "30 December 2026",
  recipientName: "Rohan",
  recipientAddress: "",
  subject: "",
  salutation: "Dear Rohan,",
  body: "I hope you are doing well! It has been a while since we caught up properly after semester exams ended.\n\nI just wrapped up my mini-project and was thinking we should meet up this weekend for coffee and plan our trip. Let me know what time works best for you.",
  closing: "Warmly,",
};

export function LetterFormatterTool() {
  const [mode, setMode] = useState<LetterMode>("formal");
  const [letter, setLetter] = useState<LetterState>(FORMAL_PRESET);

  function switchMode(next: LetterMode) {
    setMode(next);
    setLetter(next === "formal" ? FORMAL_PRESET : INFORMAL_PRESET);
  }

  function update<K extends keyof LetterState>(key: K, value: LetterState[K]) {
    setLetter((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="no-print space-y-4 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] p-0.5 text-xs">
            <button
              onClick={() => switchMode("formal")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                mode === "formal"
                  ? "bg-[var(--pl-accent)] text-[var(--pl-accent-fg)]"
                  : "text-[var(--pl-muted)]"
              }`}
            >
              Formal
            </button>
            <button
              onClick={() => switchMode("informal")}
              className={`rounded-md px-3 py-1.5 font-medium ${
                mode === "informal"
                  ? "bg-[var(--pl-accent)] text-[var(--pl-accent-fg)]"
                  : "text-[var(--pl-muted)]"
              }`}
            >
              Informal
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => switchMode(mode)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Reset
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--pl-accent)] px-3 text-xs font-medium text-[var(--pl-accent-fg)]"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              Print / PDF
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <Input label="Your name" value={letter.senderName} onChange={(v) => update("senderName", v)} />
          <Area label="Your address / city" value={letter.senderAddress} rows={2} onChange={(v) => update("senderAddress", v)} />
          <Input label="Date" value={letter.date} onChange={(v) => update("date", v)} />

          {mode === "formal" && (
            <>
              <Area label="Recipient name / title" value={letter.recipientName} rows={2} onChange={(v) => update("recipientName", v)} />
              <Area label="Recipient address" value={letter.recipientAddress} rows={2} onChange={(v) => update("recipientAddress", v)} />
              <Input label="Subject" value={letter.subject} onChange={(v) => update("subject", v)} />
            </>
          )}

          <Input label="Salutation" value={letter.salutation} onChange={(v) => update("salutation", v)} />
          <Area label="Body" value={letter.body} rows={6} onChange={(v) => update("body", v)} />
          <Input label="Closing" value={letter.closing} onChange={(v) => update("closing", v)} />
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="no-print mb-2 flex items-center justify-between text-xs text-[var(--pl-subtle)]">
          <span>A4 preview</span>
          <span className="font-mono">210 × 297 mm</span>
        </div>

        <article className="print-sheet rounded-xl border border-[var(--pl-border)] bg-white p-8 text-zinc-900 shadow-sm sm:p-12">
          <div className="space-y-5 text-[13.5px] leading-relaxed">
            <div className={mode === "informal" ? "text-right" : ""}>
              <div className="font-semibold text-zinc-950">{letter.senderName}</div>
              <div className="whitespace-pre-line text-zinc-700">{letter.senderAddress}</div>
              <div className="mt-2 text-zinc-700">{letter.date}</div>
            </div>

            {mode === "formal" && (
              <>
                <div className="whitespace-pre-line text-zinc-800">
                  <div>{letter.recipientName}</div>
                  <div>{letter.recipientAddress}</div>
                </div>
                {letter.subject && (
                  <div className="font-semibold text-zinc-950">
                    Subject: {letter.subject}
                  </div>
                )}
              </>
            )}

            <p>{letter.salutation}</p>

            <div className="whitespace-pre-line text-zinc-800">{letter.body}</div>

            <div className="pt-4">
              <p>{letter.closing}</p>
              <p className="mt-6 font-semibold text-zinc-950">{letter.senderName}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

function Input({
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
      <span className="mb-1 block text-xs text-[var(--pl-muted)]">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs outline-none focus:border-[var(--pl-accent)]"
      />
    </label>
  );
}

function Area({
  label,
  value,
  rows,
  onChange,
}: {
  label: string;
  value: string;
  rows: number;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-[var(--pl-muted)]">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2 text-xs outline-none focus:border-[var(--pl-accent)]"
      />
    </label>
  );
}
