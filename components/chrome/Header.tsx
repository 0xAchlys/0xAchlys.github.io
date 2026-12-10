"use client";

import { useEffect, useState } from "react";
import { BlogIcon } from "@/components/ui/Icons";
import { SITE } from "@/lib/site";

export default function Header() {
  const [visible, setVisible] = useState(false);
  const [glass, setGlass] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const onEnter = () => setVisible(true);
    window.addEventListener("portfolio:enter", onEnter, { once: true });
    return () => window.removeEventListener("portfolio:enter", onEnter);
  }, []);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setGlass(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-64px 0px 0px 0px" }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 flex h-14 items-center justify-between border-b px-5 font-mono text-xs tracking-[0.2em] transition-all duration-300 sm:h-16 sm:px-8 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      } ${
        glass
          ? "border-umber/35 bg-obsidian/60 backdrop-blur-md"
          : "border-transparent bg-transparent backdrop-blur-none"
      }`}
    >
      <span className="text-base font-medium text-white mix-blend-difference sm:text-lg">
        {SITE.brand}
      </span>
      <a
        href={SITE.blogUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-label="VISIT"
        className="inline-flex cursor-pointer items-center gap-1.5 py-2 -my-2 text-white mix-blend-difference transition-opacity duration-200 hover:opacity-70"
      >
        <span>BLOG</span>
        <BlogIcon className="h-3.5 w-3.5" />
      </a>
    </header>
  );
}
