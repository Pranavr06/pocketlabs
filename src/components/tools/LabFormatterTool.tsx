"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { useFileHandoff } from "@/lib/file-handoff";

interface LabRecordState {
  institution: string;
  course: string;
  experimentNo: string;
  date: string;
  studentName: string;
  rollNo: string;
  title: string;
  language: "C" | "C++" | "Java" | "Python" | "SQL";
  aim: string;
  algorithm: string;
  code: string;
  outputText: string;
  result: string;
}

const DEFAULT_RECORD: LabRecordState = {
  institution: "Department of Computer Science & Engineering",
  course: "CS304 — Operating Systems Lab",
  experimentNo: "04",
  date: "27 Dec 2026",
  studentName: "Pranav R",
  rollNo: "23CS042",
  title: "CPU Scheduling — Round Robin Algorithm",
  language: "Python",
  aim: "To implement and simulate the Round Robin CPU scheduling algorithm and compute average waiting time and turnaround time.",
  algorithm: `1. Read number of processes n, burst times bt[i], and quantum q.
2. Initialize remaining time rem[i] = bt[i] and current time t = 0.
3. Cycle through processes until all remaining times reach 0.
4. Compute waiting time and turnaround time averages.`,
  code: `def round_robin(processes, burst, quantum):
    rem = burst[:]
    t, wt = 0, [0] * len(processes)
    while any(r > 0 for r in rem):
        for i in range(len(processes)):
            if rem[i] > 0:
                step = min(rem[i], quantum)
                t += step
                rem[i] -= step
                if rem[i] == 0:
                    wt[i] = t - burst[i]
    return sum(wt) / len(processes)`,
  outputText: "Average Waiting Time: 4.33 ms | Average Turnaround Time: 8.00 ms",
  result:
    "The Round Robin CPU scheduling algorithm was implemented and verified for the given test case.",
};

async function processScreenshotForPrint(file: File, invert: boolean): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.drawImage(bitmap, 0, 0);

  if (invert) {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = 255 - d[i];
      d[i + 1] = 255 - d[i + 1];
      d[i + 2] = 255 - d[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  return canvas.toDataURL("image/png");
}

export function LabFormatterTool() {
  const shotInputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [record, setRecord] = useState<LabRecordState>(DEFAULT_RECORD);
  const [invertShots, setInvertShots] = useState(true);
  const [rawShots, setRawShots] = useState<File[]>([]);
  const [renderedShots, setRenderedShots] = useState<string[]>([]);

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed.length > 0) {
      const imgs = handed.filter((f) => f.type.startsWith("image/"));
      if (imgs.length) setRawShots((prev) => [...prev, ...imgs]);
      const codeFile = handed.find((f) => !f.type.startsWith("image/"));
      if (codeFile) {
        void codeFile.text().then((txt) => update("code", txt));
      }
    }
  }, [consumePendingFiles]);

  useEffect(() => {
    let active = true;
    async function renderAll() {
      const urls = await Promise.all(
        rawShots.map((f) => processScreenshotForPrint(f, invertShots))
      );
      if (active) setRenderedShots(urls);
    }
    void renderAll();
    return () => {
      active = false;
    };
  }, [rawShots, invertShots]);

  function update<K extends keyof LabRecordState>(key: K, value: LabRecordState[K]) {
    setRecord((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="no-print space-y-4 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
            Experiment Details
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setRecord(DEFAULT_RECORD);
                setRawShots([]);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2.5 py-1.5 text-xs transition hover:border-emerald-500/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
            >
              <Printer className="h-3.5 w-3.5" />
              Export A4 PDF
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Experiment No." value={record.experimentNo} onChange={(v) => update("experimentNo", v)} />
            <Field label="Date" value={record.date} onChange={(v) => update("date", v)} />
          </div>
          <Field label="Department / Institution" value={record.institution} onChange={(v) => update("institution", v)} />
          <Field label="Course / Lab" value={record.course} onChange={(v) => update("course", v)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Student Name" value={record.studentName} onChange={(v) => update("studentName", v)} />
            <Field label="Roll No." value={record.rollNo} onChange={(v) => update("rollNo", v)} />
          </div>
          <Field label="Experiment Title" value={record.title} onChange={(v) => update("title", v)} />
          <TextArea label="Aim" value={record.aim} rows={2} onChange={(v) => update("aim", v)} />
          <TextArea label="Algorithm" value={record.algorithm} rows={4} mono onChange={(v) => update("algorithm", v)} />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-medium text-[var(--pl-muted)]">
              Code Language
            </span>
            <select
              value={record.language}
              onChange={(e) => update("language", e.target.value as LabRecordState["language"])}
              className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2 py-1 text-xs outline-none"
            >
              {(["C", "C++", "Java", "Python", "SQL"] as const).map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
          <TextArea label={`Source Code (${record.language})`} value={record.code} rows={6} mono onChange={(v) => update("code", v)} />

          <div className="space-y-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">Terminal / IDE Screenshots</span>
              <button
                onClick={() => shotInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2.5 py-1 text-[11px] font-medium"
              >
                <ImagePlus className="h-3.5 w-3.5 text-emerald-500" />
                Add screenshot
              </button>
              <input
                ref={shotInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    setRawShots((prev) => [...prev, ...Array.from(e.target.files!)]);
                  }
                }}
              />
            </div>
            <label className="flex items-center gap-2 text-[11px] text-[var(--pl-muted)]">
              <input
                type="checkbox"
                checked={invertShots}
                onChange={(e) => setInvertShots(e.target.checked)}
                className="accent-emerald-500"
              />
              Auto-invert dark screenshots to ink-saving black-on-white
            </label>
            {rawShots.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {rawShots.map((f, i) => (
                  <button
                    key={`${f.name}-${i}`}
                    onClick={() => setRawShots((prev) => prev.filter((_, idx) => idx !== i))}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2 py-0.5 text-[11px]"
                  >
                    {f.name}
                    <Trash2 className="h-3 w-3 text-rose-400" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <TextArea label="Output Summary" value={record.outputText} rows={2} mono onChange={(v) => update("outputText", v)} />
          <TextArea label="Result" value={record.result} rows={2} onChange={(v) => update("result", v)} />
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="no-print mb-2 flex items-center justify-between text-xs text-[var(--pl-muted)]">
          <span>Live A4 Print Preview</span>
          <span className="font-mono text-[11px]">210 × 297 mm · Margins: 14mm</span>
        </div>

        <article className="print-sheet mx-auto rounded-2xl border border-[var(--pl-border)] bg-white p-8 text-zinc-900 shadow-xl sm:p-10">
          <header className="border-b-2 border-zinc-900 pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
              {record.institution}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-zinc-950">{record.course}</h2>
              <span className="font-mono text-xs font-semibold text-zinc-700">
                EXP NO: {record.experimentNo}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-2.5 text-xs text-zinc-700">
              <div>
                <span className="font-semibold text-zinc-900">Name:</span> {record.studentName}
              </div>
              <div>
                <span className="font-semibold text-zinc-900">Roll No:</span> {record.rollNo}
              </div>
              <div className="text-right">
                <span className="font-semibold text-zinc-900">Date:</span> {record.date}
              </div>
            </div>
          </header>

          <div className="mt-6 space-y-5 text-[13px] leading-relaxed">
            <h3 className="text-base font-bold text-zinc-950">{record.title}</h3>
            <Section title="Aim">{record.aim}</Section>
            <Section title="Algorithm" mono>{record.algorithm}</Section>
            <Section title={`Source Code (${record.language})`} mono>
              {record.code}
            </Section>

            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-zinc-900">
                Output
              </h4>
              {record.outputText && (
                <pre className="whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11.5px] text-zinc-800">
                  {record.outputText}
                </pre>
              )}
              {renderedShots.length > 0 && (
                <div className="mt-3 space-y-3">
                  {renderedShots.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Terminal output ${i + 1}`}
                      className="max-h-72 w-auto rounded border border-zinc-300 object-contain"
                    />
                  ))}
                </div>
              )}
            </section>

            <Section title="Result">{record.result}</Section>
          </div>

          <footer className="mt-10 flex items-end justify-between border-t border-zinc-200 pt-5 text-xs text-zinc-600">
            <div>
              <div className="mb-1 h-px w-36 bg-zinc-400" />
              <span>Student Signature</span>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">Page 1</span>
            <div className="text-right">
              <div className="mb-1 h-px w-36 bg-zinc-400" />
              <span>Faculty Signature</span>
            </div>
          </footer>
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
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-[var(--pl-muted)]">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500/50"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  rows,
  mono,
  onChange,
}: {
  label: string;
  value: string;
  rows: number;
  mono?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-[var(--pl-muted)]">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500/50 ${
          mono ? "font-mono" : ""
        }`}
      />
    </label>
  );
}

function Section({
  title,
  children,
  mono,
}: {
  title: string;
  children: string;
  mono?: boolean;
}) {
  return (
    <section>
      <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
        {title}
      </h4>
      {mono ? (
        <pre className="whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11.5px] leading-relaxed text-zinc-800">
          {children}
        </pre>
      ) : (
        <p className="whitespace-pre-wrap text-zinc-800">{children}</p>
      )}
    </section>
  );
}
