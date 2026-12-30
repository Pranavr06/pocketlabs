"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  FileText,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";
import { analyzeResumeText } from "@/lib/ats-analyzer";
import { useFileHandoff } from "@/lib/file-handoff";
import { getPdfJs } from "@/lib/pdf-client";

const SAMPLE_RESUME = `Arjun Mehta
arjun.mehta@example.com | +91 98765 43210 | github.com/arjunmehta | linkedin.com/in/arjunmehta

Summary
Final-year Computer Science engineering student building local-first web tools and distributed systems.

Experience
Software Engineering Intern — Acme Labs (May 2026 – Jul 2026)
- Built TypeScript and Next.js dashboard reducing query latency by 38%.
- Automated CI pipelines across 14 microservices and cut build time by 25%.

Projects
PocketLabs — Local-First Browser Toolbox
- Implemented client-side PDF merge/split/redact and image compression pipelines with Web Workers.

Technical Skills
TypeScript, React, Next.js, Node.js, Tailwind CSS, SQL, Git, Docker, REST APIs

Education
B.Tech in Computer Science & Engineering (2023 – 2027)
`;

async function extractTextAndLayoutFromPdf(
  file: File
): Promise<{ text: string; multiColumnSuspected: boolean }> {
  const pdfjs = await getPdfJs();
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  let splitLinesCount = 0;

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const lines: string[] = [];

    for (const item of content.items) {
      if (!("str" in item)) continue;
      lines.push(item.str);
      // Heuristic: items starting past 52% of page width on same page suggest 2-column layout
      if (item.transform && item.transform[4] > viewport.width * 0.52 && item.str.trim().length > 12) {
        splitLinesCount++;
      }
    }
    pages.push(lines.join("\n"));
  }

  return {
    text: pages.join("\n\n"),
    multiColumnSuspected: splitLinesCount > 12,
  };
}

export function AtsXrayTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { consumePendingFiles } = useFileHandoff();
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [multiColumn, setMultiColumn] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    setFileName(file.name);
    try {
      if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") {
        const extracted = await extractTextAndLayoutFromPdf(file);
        setResumeText(extracted.text);
        setMultiColumn(extracted.multiColumnSuspected);
      } else {
        setResumeText(await file.text());
        setMultiColumn(false);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not parse file: ${err.message}`
          : "Failed to parse resume file."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const handed = consumePendingFiles();
    if (handed[0]) void handleFile(handed[0]);
  }, [consumePendingFiles]);

  const analysis = useMemo(
    () =>
      resumeText.trim()
        ? analyzeResumeText(resumeText, jobDescription, multiColumn)
        : null,
    [resumeText, jobDescription, multiColumn]
  );

  const scoreTone = !analysis
    ? "text-[var(--pl-muted)]"
    : analysis.score >= 80
      ? "text-emerald-500"
      : analysis.score >= 60
        ? "text-amber-500"
        : "text-rose-500";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void handleFile(f);
          }}
          className="cursor-pointer rounded-2xl border border-dashed border-[var(--pl-border)] bg-[var(--pl-surface)] p-6 text-center transition hover:border-emerald-500/50"
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface-2)] text-emerald-500">
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium">
            {loading
              ? "Extracting text locally..."
              : fileName
                ? `Loaded: ${fileName}`
                : "Drop a resume (.pdf or .txt)"}
          </p>
          <p className="mt-1 text-xs text-[var(--pl-muted)]">
            Uses pdfjs-dist locally to show exact ATS extraction order.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
            Raw ATS Extraction Order
          </label>
          <button
            onClick={() => {
              setFileName("sample-resume.txt");
              setResumeText(SAMPLE_RESUME);
              setMultiColumn(false);
              setError(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface)] px-2.5 py-1 text-[11px] font-medium transition hover:border-emerald-500/40"
          >
            <Sparkles className="h-3 w-3 text-emerald-500" />
            Load sample
          </button>
        </div>

        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Raw extracted resume text appears here..."
          rows={10}
          className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5 font-mono text-xs leading-relaxed outline-none focus:border-emerald-500/50"
        />

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
            Job Description (Optional — missing keywords)
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the target job description to compare required skills & keywords..."
            rows={5}
            className="w-full rounded-xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-3.5 text-xs leading-relaxed outline-none focus:border-emerald-500/50"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
            {error}
          </div>
        )}
      </div>

      <div className="lg:col-span-6">
        {!analysis ? (
          <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-8 text-center">
            <FileSearch className="mb-3 h-8 w-8 text-[var(--pl-muted)]" />
            <p className="text-sm font-medium">Drop a resume or load the sample to run X-Ray</p>
            <p className="mt-1 max-w-sm text-xs text-[var(--pl-muted)]">
              Checks raw extraction order, 2-column risks, quantified bullet ratio, action
              verbs, links, and JD keyword coverage.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                    ATS Readability Score
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className={`text-4xl font-semibold ${scoreTone}`}>
                      {analysis.score}
                    </span>
                    <span className="text-sm text-[var(--pl-muted)]">/ 100</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-right text-xs">
                  <div className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-2">
                    <div className="text-[10px] text-[var(--pl-muted)]">Words</div>
                    <div className="font-mono text-sm font-semibold">{analysis.wordCount}</div>
                  </div>
                  <div className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-2">
                    <div className="text-[10px] text-[var(--pl-muted)]">Quantified</div>
                    <div className="font-mono text-sm font-semibold">
                      {analysis.quantifiedRatio}%
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-2.5 py-2">
                    <div className="text-[10px] text-[var(--pl-muted)]">Verbs</div>
                    <div className="font-mono text-sm font-semibold">
                      {analysis.actionVerbsFound.length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2">
                  <span className="text-[var(--pl-muted)]">Email: </span>
                  <span className={analysis.email ? "text-emerald-500" : "text-rose-500"}>
                    {analysis.email ?? "Not detected"}
                  </span>
                </div>
                <div className="rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2">
                  <span className="text-[var(--pl-muted)]">Phone: </span>
                  <span className={analysis.phone ? "text-emerald-500" : "text-rose-500"}>
                    {analysis.phone ?? "Not detected"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                <FileText className="h-3.5 w-3.5" />
                Section Detection
              </h2>
              <div className="space-y-2">
                {analysis.sections.map((section) => (
                  <div
                    key={section.label}
                    className="flex items-start gap-2.5 rounded-lg border border-[var(--pl-border)] bg-[var(--pl-surface-2)] px-3 py-2"
                  >
                    {section.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pl-muted)]" />
                    )}
                    <div>
                      <div className="text-xs font-medium">{section.label}</div>
                      <div className="text-[11px] text-[var(--pl-muted)]">{section.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {analysis.warnings.length > 0 && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <h2 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Parser Warnings
                </h2>
                <ul className="space-y-1.5 text-xs">
                  {analysis.warnings.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.keywordMatch && (
              <div className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--pl-muted)]">
                    Job Description Match
                  </h2>
                  <span className="font-mono text-sm font-semibold text-emerald-500">
                    {analysis.keywordMatch.percent}%
                  </span>
                </div>
                {analysis.keywordMatch.missing.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.keywordMatch.missing.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] text-rose-500"
                      >
                        Missing: {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
