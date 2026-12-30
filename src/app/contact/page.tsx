import type { Metadata } from "next";
import Link from "next/link";
import { SITE_OG_IMAGE } from "@/lib/site";
import {
  ArrowLeft,
  Bug,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Lightbulb,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Pranav R, the creator of PocketLabs — email, GitHub, LinkedIn, and portfolio.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact — PocketLabs",
    description:
      "Get in touch with Pranav R, the creator of PocketLabs — email, GitHub, LinkedIn, and portfolio.",
    url: "/contact",
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Contact — PocketLabs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact — PocketLabs",
    description:
      "Get in touch with Pranav R, the creator of PocketLabs — email, GitHub, LinkedIn, and portfolio.",
    images: [SITE_OG_IMAGE],
  },
};

const EMAIL = "pranavkundapura18@gmail.com";

function buildMailto(subject: string, body: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const FEEDBACK_ACTIONS = [
  {
    label: "Feature",
    description:
      "Suggest a new browser tool, workflow shortcut, or file format.",
    icon: Lightbulb,
    href: buildMailto(
      "[PocketLabs] Feature Request: ",
      "Hi Pranav,\n\nI have a feature idea for PocketLabs:\n\nTool / Area:\nWhat it should do:\nWhy it would be helpful:\n"
    ),
    primary: true,
  },
  {
    label: "Report a Bug",
    description:
      "Share the tool name, steps to reproduce, and your browser/OS.",
    icon: Bug,
    href: buildMailto(
      "[PocketLabs] Bug Report: ",
      "Hi Pranav,\n\nI ran into a bug on PocketLabs:\n\nTool / Page:\nSteps to reproduce:\nExpected behavior:\nActual behavior:\nBrowser & OS:\n"
    ),
    primary: false,
  },
  {
    label: "Connect with Me",
    description:
      "Say hello, share general feedback, or collaborate on open source.",
    icon: MessageSquare,
    href: buildMailto(
      "[PocketLabs] Hello Pranav!",
      "Hi Pranav,\n\nI'd love to connect or share feedback about PocketLabs:\n\n"
    ),
    primary: false,
  },
];

const CONTACT_LINKS = [
  {
    label: "Email",
    value: "pranavkundapura18@gmail.com",
    href: "mailto:pranavkundapura18@gmail.com",
    icon: Mail,
    external: false,
  },
  {
    label: "GitHub",
    value: "github.com/Pranavr06",
    href: "https://github.com/Pranavr06",
    icon: Github,
    external: true,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/pranavr06",
    href: "https://www.linkedin.com/in/pranavr06/",
    icon: Linkedin,
    external: true,
  },
  {
    label: "Portfolio",
    value: "pranavr.netlify.app",
    href: "https://pranavr.netlify.app",
    icon: Globe,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] hover:text-[var(--pl-text)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Back to PocketLabs
      </Link>

      <h1 className="font-serif text-4xl tracking-tight">Contact</h1>
      <p className="mt-2 text-sm text-[var(--pl-muted)]">
        Have feedback, a tool idea, or a bug report? Reach out directly.
      </p>

      {/* Creator Info Card */}
      <section className="mt-8 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#0F5C45] dark:text-[#F28C28]">
              Built by
            </span>
            <h2 className="mt-1 font-serif text-3xl tracking-tight">Pranav R</h2>
          </div>
          <a
            href="https://pranavr.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0F5C45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#093B2C] dark:bg-[#F28C28] dark:text-[#071913] dark:hover:bg-[#ffa043]"
          >
            Visit portfolio
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
          </a>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[var(--pl-muted)]">
          A curious mind and builder at heart—exploring ideas, understanding how
          things work, and turning thoughts into practical, privacy-respecting
          software. PocketLabs is crafted to give students and everyday users
          fast, reliable browser tools without logins or server uploads.
        </p>

        <div className="mt-5 grid gap-3 border-t border-[var(--pl-border)] pt-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C45] dark:text-[#F28C28]"
              strokeWidth={1.75}
            />
            <div>
              <div className="text-[11px] font-medium text-[var(--pl-subtle)]">
                Education
              </div>
              <div className="text-xs font-semibold">
                B.Tech ISE, NMAMIT (&apos;28)
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C45] dark:text-[#F28C28]"
              strokeWidth={1.75}
            />
            <div>
              <div className="text-[11px] font-medium text-[var(--pl-subtle)]">
                Based in
              </div>
              <div className="text-xs font-semibold">Udupi, Karnataka</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Sparkles
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5C45] dark:text-[#F28C28]"
              strokeWidth={1.75}
            />
            <div>
              <div className="text-[11px] font-medium text-[var(--pl-subtle)]">
                Interests
              </div>
              <div className="text-xs font-semibold">
                Full-Stack, Cybersecurity &amp; AI/ML
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Links */}
      <section className="mt-5 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
        <h2 className="text-sm font-semibold">Connect</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {CONTACT_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 py-3.5 transition-colors hover:border-[#F28C28]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F5C45]/10 text-[#0F5C45] dark:bg-[#F28C28]/15 dark:text-[#F28C28]">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[var(--pl-subtle)]">
                      {item.label}
                    </div>
                    <div className="truncate text-xs font-semibold">
                      {item.value}
                    </div>
                  </div>
                </div>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0 text-[var(--pl-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F28C28]"
                  strokeWidth={1.75}
                />
              </a>
            );
          })}
        </div>
      </section>

      {/* Ideas, Bugs & Feedback */}
      <section className="mt-5 rounded-2xl border border-[var(--pl-border)] bg-[var(--pl-surface)] p-6">
        <h2 className="font-serif text-2xl tracking-tight">
          Have any ideas, have any bug issues, or want to give feedback?
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[var(--pl-muted)]">
          PocketLabs is open-source and actively evolving. Pick an option below
          to open your email client with a pre-filled template:
        </p>

        <ul className="mt-4 space-y-4 text-xs leading-relaxed text-[var(--pl-muted)] sm:space-y-2">
          {FEEDBACK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <li key={action.label}>
                <div>
                  <span className="font-semibold text-[var(--pl-text)]">
                    {action.label}:
                  </span>{" "}
                  {action.description}
                </div>
                <a
                  href={action.href}
                  className={
                    action.primary
                      ? "mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0F5C45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#093B2C] sm:hidden dark:bg-[#F28C28] dark:text-[#071913] dark:hover:bg-[#ffa043]"
                      : "mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 text-xs font-semibold transition-colors hover:border-[#F28C28] sm:hidden"
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span>{action.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 hidden gap-3 sm:grid sm:grid-cols-3">
          {FEEDBACK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <a
                key={action.label}
                href={action.href}
                className={
                  action.primary
                    ? "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F5C45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#093B2C] dark:bg-[#F28C28] dark:text-[#071913] dark:hover:bg-[#ffa043]"
                    : "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--pl-border)] bg-[var(--pl-bg)] px-4 text-xs font-semibold transition-colors hover:border-[#F28C28]"
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>{action.label}</span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
