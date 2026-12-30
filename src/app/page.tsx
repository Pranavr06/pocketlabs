import { ArrowRight } from "lucide-react";
import { UniversalDropzone } from "@/components/UniversalDropzone";
import { TaglineReveal } from "@/components/TaglineReveal";
import { ToolGrid } from "@/components/ToolGrid";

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
