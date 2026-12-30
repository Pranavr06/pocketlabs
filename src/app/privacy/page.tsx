import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Cpu, Database, EyeOff, Lock, Settings, ShieldCheck } from "lucide-react";
import { SITE_OG_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How PocketLabs keeps every file, scan, resume, and expense record 100% local in your browser with zero uploads.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy — PocketLabs",
    description:
      "How PocketLabs keeps every file, scan, resume, and expense record 100% local in your browser with zero uploads.",
    url: "/privacy",
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Privacy — PocketLabs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — PocketLabs",
    description:
      "How PocketLabs keeps every file, scan, resume, and expense record 100% local in your browser with zero uploads.",
    images: [SITE_OG_IMAGE],
  },
};

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Zero file uploads",
    body: "Every PDF, image, video, audio clip, and ZIP archive you open in PocketLabs stays inside your browser's memory. Nothing is sent to a server or cloud bucket.",
  },
  {
    icon: Cpu,
    title: "100% client-side engines",
    body: "Processing runs locally on your device using HTML5 Canvas, pdf-lib, pdfjs-dist, WebAssembly FFmpeg, Web Audio API, and JSZip.",
  },
  {
    icon: EyeOff,
    title: "No accounts or tracking",
    body: "PocketLabs does not require login, does not set advertising or analytics cookies, and never fingerprints or profiles your usage.",
  },
  {
    icon: Database,
    title: "Optional local storage only",
    body: "Your theme preference, pinned tools, recent tool history, and Student Monthly Expense Sheet entries are saved strictly in your browser's localStorage.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Back to PocketLabs
      </Link>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5C45]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#0F5C45] dark:bg-[#F28C28]/15 dark:text-[#F28C28]">
          <Lock className="h-3 w-3" strokeWidth={2} />
          100% local in your browser
        </span>
      </div>

      <h1 className="mt-4 font-serif text-4xl tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--pl-muted)]">
        PocketLabs is built on a simple guarantee: your assignments, resumes,
        scans, IDs, and personal bills never leave your own device.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <section
              key={item.title}
              className="rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F5C45]/10 text-[#0F5C45] dark:bg-[#F28C28]/15 dark:text-[#F28C28]">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <h2 className="mt-4 text-sm font-semibold tracking-tight">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--pl-muted)]">
                {item.body}
              </p>
            </section>
          );
        })}
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
        <h2 className="text-sm font-semibold">What stays in your browser</h2>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--pl-muted)]">
          <li>
            <span className="font-semibold text-[var(--pl-text)]">
              Files you process:
            </span>{" "}
            Held temporarily in RAM while the tab is open and discarded as soon
            as you close or refresh the page.
          </li>
          <li>
            <span className="font-semibold text-[var(--pl-text)]">
              Preferences &amp; Expense Sheet:
            </span>{" "}
            Stored in{" "}
            <code className="rounded bg-[var(--pl-bg)] px-1.5 py-0.5 font-mono text-[11px]">
              localStorage
            </code>{" "}
            on your device so your dark mode, pinned tools, and monthly budget
            persist across sessions.
          </li>
          <li>
            <span className="font-semibold text-[var(--pl-text)]">
              Full control:
            </span>{" "}
            You can inspect and wipe all locally stored PocketLabs data in one
            click at any time.
          </li>
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--pl-border)] pt-4">
          <Link
            href="/settings"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F5C45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#093B2C] dark:bg-[#F28C28] dark:text-[#071913] dark:hover:bg-[#ffa043]"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
            Manage local data
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-9 items-center rounded-lg border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 text-xs font-medium hover:border-[#F28C28]"
          >
            Questions? Contact Pranav R
          </Link>
        </div>
      </section>
    </div>
  );
}
