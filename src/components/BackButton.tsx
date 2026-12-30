"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  label?: string;
  fallbackHref?: string;
  className?: string;
}

export function BackButton({
  label = "Back",
  fallbackHref = "/",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  function handleBack() {
    const hasInAppHistory =
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      (sessionStorage.getItem("pl_in_app") === "1" ||
        document.referrer.startsWith(window.location.origin));

    if (hasInAppHistory) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pl-muted)] transition-colors duration-150 hover:text-[var(--pl-text)] ${className}`}
    >
      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
      {label}
    </button>
  );
}
