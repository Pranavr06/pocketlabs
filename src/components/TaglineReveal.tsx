"use client";

import { useEffect, useRef, useState } from "react";

interface TaglineRevealProps {
  lines: string[];
}

export function TaglineReveal({ lines }: TaglineRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(0);

  const words = lines.flatMap((line, lineIdx) =>
    line.split(" ").map((word, wordIdx) => ({
      word,
      key: `${lineIdx}-${wordIdx}-${word}`,
      isLineEnd: wordIdx === line.split(" ").length - 1,
    }))
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisibleCount(words.length);
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        let current = 0;
        const timer = window.setInterval(() => {
          current += 1;
          setVisibleCount(current);
          if (current >= words.length) {
            window.clearInterval(timer);
          }
        }, 65);
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [words.length]);

  return (
    <section
      ref={containerRef}
      aria-label="Core promise"
      className="mx-auto max-w-3xl py-20 text-center sm:py-24"
    >
      <p className="font-serif text-4xl leading-[1.08] tracking-tight text-[#0F5C45] dark:text-white sm:text-5xl lg:text-6xl">
        {words.map((item, idx) => (
          <span key={item.key}>
            <span
              className="pl-reveal-word transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ opacity: idx < visibleCount ? 1 : 0.22 }}
            >
              {item.word}
            </span>
            {item.isLineEnd ? <br /> : " "}
          </span>
        ))}
      </p>
      <div className="mx-auto mt-6 h-1 w-14 rounded-full bg-[#F28C28]" />
    </section>
  );
}
