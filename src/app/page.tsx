import Link from "next/link";
import { ArrowRight, Camera, FileSearch, Mail } from "lucide-react";
import { UniversalDropzone } from "@/components/UniversalDropzone";
import { TaglineReveal } from "@/components/TaglineReveal";
import { ToolGrid } from "@/components/ToolGrid";

const SPOTLIGHTS = [
  {
    slug: "pdf-scanner-studio",
    title: "Mobile Document Scanner",
    desc: "Snap notes on your phone, apply crisp B&W scan filters, and export a clean multi-page PDF.",
    icon: Camera,
    accent: "bg-[#0F5C45] text-white",
  },
  {
    slug: "ats-xray",
    title: "ATS Resume X-Ray",
    desc: "See the exact reading order hiring software extracts and catch missing job keywords before applying.",
    icon: FileSearch,
    accent: "bg-[#F28C28] text-[#09261D]",
  },
  {
    slug: "letter-formatter",
    title: "Formal & Informal Letters",
    desc: "Generate crisp A4 formal letters, leave requests, and personal notes ready to print or save as PDF.",
    icon: Mail,
    accent: "bg-[#093B2C] text-white",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Full-viewport, theme-responsive Hero Band */}
      <section className="flex min-h-[calc(100svh-4rem)] items-center bg-[#0F5C45] text-white transition-colors duration-300 dark:border-b dark:border-white/10 dark:bg-[#04110D]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h1 className="pl-enter font-serif text-5xl leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[68px]">
              Everyday tools for students, crafted for your browser.
            </h1>

            <p className="pl-enter pl-enter-delay-1 mt-5 max-w-xl text-base leading-relaxed text-white/80">
              Scan notes to PDF, format letters and resumes, redact private
              details, edit media, and track monthly expenses with zero uploads
              and no login.
            </p>

            <div className="pl-enter pl-enter-delay-2 mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#tools"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F28C28] px-6 text-sm font-semibold text-[#09261D] transition-colors duration-200 hover:bg-[#ffa043] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28C28]"
              >
                View all tools
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </a>
            </div>
          </div>

          <div className="pl-enter pl-enter-delay-3 lg:col-span-6">
            <UniversalDropzone />
          </div>
        </div>
      </section>

      {/* Main White Editorial Surface */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Three Spotlight Cards */}
        <section className="grid gap-4 pt-12 md:grid-cols-3">
          {SPOTLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className={`group flex flex-col justify-between rounded-2xl p-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${item.accent}`}
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/15">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h2 className="mt-5 font-serif text-2xl tracking-tight">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed opacity-85">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold">
                  Launch tool
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </span>
              </Link>
            );
          })}
        </section>

        <TaglineReveal
          lines={[
            "Your assignments, scans, and bills",
            "never leave your own device.",
          ]}
        />

        <ToolGrid />
      </div>
    </div>
  );
}
