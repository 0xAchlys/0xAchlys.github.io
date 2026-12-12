"use client";

import { useEffect, useRef, useState } from "react";
import { BlogIcon, GitHubIcon, LinkedInIcon } from "@/components/ui/Icons";
import { MaskedText } from "@/components/ui/MaskedText";
import {
  createAnimTracker,
  gpuAnimate,
  type GpuAnimHandle,
  HOVER_EASE_CSS,
  observeScrollCycle,
} from "@/lib/scrollCycle";
import { SITE } from "@/lib/site";

const HEADLINE_LINES = ["LET'S BUILD", "STUFF"] as const;

const ELSEWHERE = [
  { label: "GITHUB", href: SITE.githubUrl, icon: <GitHubIcon /> },
  { label: "LINKEDIN", href: SITE.linkedinUrl, icon: <LinkedInIcon /> },
  { label: "BLOG", href: SITE.blogUrl, icon: <BlogIcon /> },
] as const;

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const updateClock = () => {
      if (clockRef.current) {
        clockRef.current.textContent = `INDIA / ${fmt.format(new Date())} IST`;
      }
    };

    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const triggers = Array.from(el.querySelectorAll<HTMLElement>(".contact-trigger"));
    const tracker = createAnimTracker();

    const park = (node: HTMLElement, edge: -1 | 1) => {
      tracker.stop(node);
      node.querySelectorAll<HTMLElement>(".contact-char").forEach((c) => {
        c.style.transform = `translate3d(0, ${edge * 110}%, 0)`;
      });
      node.querySelectorAll<HTMLElement>(".contact-line").forEach((l) => {
        l.style.clipPath = "inset(0 100% 0 0)";
      });
      node.querySelectorAll<HTMLElement>(".contact-fill").forEach((f) => {
        f.style.transform = "scaleX(0)";
      });
      node.querySelectorAll<HTMLElement>(".contact-slot").forEach((s) => {
        s.style.transform = `translate3d(0, ${edge * 105}%, 0)`;
        s.style.opacity = "0";
      });
    };

    const transition = (node: HTMLElement, phase: "in" | "out", edge: -1 | 1) => {
      tracker.stop(node);
      const entering = phase === "in";
      const op: [number, number] = entering ? [0, 1] : [1, 0];
      const group: GpuAnimHandle[] = [];

      const lines = node.querySelectorAll<HTMLElement>(".contact-line");
      if (lines.length) {
        group.push(
          gpuAnimate(
            lines,
            {
              clipPath: entering
                ? ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]
                : ["inset(0 0% 0 0)", "inset(0 100% 0 0)"],
            },
            { duration: entering ? 900 : 650 }
          )
        );
      }

      const chars = node.querySelectorAll<HTMLElement>(".contact-char");
      if (chars.length) {
        const off = `translate3d(0, ${edge * 110}%, 0)`;
        group.push(
          gpuAnimate(
            chars,
            { transform: entering ? [off, "translate3d(0, 0, 0)"] : ["translate3d(0, 0, 0)", off] },
            { stagger: entering ? 28 : 16, duration: entering ? 950 : 650 }
          )
        );
      }

      const fills = node.querySelectorAll<HTMLElement>(".contact-fill");
      if (fills.length) {
        group.push(
          gpuAnimate(
            fills,
            { transform: entering ? ["scaleX(0)", "scaleX(1)"] : ["scaleX(1)", "scaleX(0)"] },
            {
              delay: entering ? 350 : 0,
              duration: entering ? 500 : 400,
              easing: HOVER_EASE_CSS,
            }
          )
        );
      }

      const slots = node.querySelectorAll<HTMLElement>(".contact-slot");
      if (slots.length) {
        const off = `translate3d(0, ${edge * 105}%, 0)`;
        group.push(
          gpuAnimate(
            slots,
            {
              transform: entering ? [off, "translate3d(0, 0, 0)"] : ["translate3d(0, 0, 0)", off],
              opacity: op,
            },
            { stagger: entering ? 80 : 40, duration: entering ? 850 : 600 }
          )
        );
      }

      tracker.track(node, group);
    };

    const disconnect = observeScrollCycle(triggers, {
      onTransition: transition,
      onPark: park,
      rootMargin: "-4% 0px 0px 0px",
      onImmediate: (node) => {
        node.querySelectorAll<HTMLElement>(".contact-char, .contact-slot").forEach((s) => {
          s.style.transform = "translate3d(0, 0, 0)";
          s.style.opacity = "1";
        });
        node.querySelectorAll<HTMLElement>(".contact-line").forEach((l) => {
          l.style.clipPath = "inset(0 0% 0 0)";
        });
        node.querySelectorAll<HTMLElement>(".contact-fill").forEach((f) => {
          f.style.transform = "scaleX(1)";
        });
      },
    });

    return () => {
      disconnect();
      tracker.stopAll(triggers);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; mailto link remains available
    }
  };

  return (
    <footer
      ref={sectionRef}
      className="relative z-10 flex min-h-[calc(100svh-20px)] w-full flex-col justify-between border-t border-umber/50 px-5 pt-6 pb-8 text-alabaster select-none sm:min-h-[calc(100svh-28px)] sm:px-8"
    >
      {/* Subtle burgundy ambient depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_24%_48%,rgba(73,17,28,0.28),transparent_58%)]"
      />
      {/* Top status strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.2em] text-taupe sm:text-xs">
        <span className="inline-flex items-center gap-2 text-alabaster/90">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-burgundy ring-1 ring-taupe/60" />
          AVAILABLE FOR WORK
        </span>
        <span ref={clockRef}>INDIA / --:--:-- IST</span>
        <span className="hidden sm:inline">{SITE.handle.toUpperCase()}</span>
      </div>

      {/* Main 3-column editorial grid */}
      <div className="my-auto grid grid-cols-2 items-start gap-x-4 gap-y-8 py-6 lg:grid-cols-12 lg:gap-8 lg:py-12">
        {/* Left: Giant stacked headline + tagline */}
        <div className="contact-trigger col-span-2 lg:col-span-6">
          {HEADLINE_LINES.map((line, idx) => (
            <h2
              key={line}
              aria-label={line}
              className={`font-[family-name:var(--font-display)] text-[clamp(3.6rem,17.2vw,8.6rem)] leading-[1.04] tracking-[-0.02em] text-alabaster sm:text-[clamp(4.2rem,10.8vw,8.6rem)] ${
                idx > 0 ? "mt-6 sm:mt-7" : ""
              }`}
            >
              <span className="inline-flex origin-left scale-y-[1.48] sm:scale-x-[1.06] sm:scale-y-[1.32]">
                <MaskedText
                  text={line}
                  charClass="contact-char"
                  spaceClass="w-[0.18em]"
                  charStyle={{ transform: "translate3d(0, 110%, 0)" }}
                />
              </span>
            </h2>
          ))}

          <div className="mt-8 overflow-hidden sm:mt-10">
            <p
              className="contact-slot font-mono text-sm tracking-[0.22em] text-taupe opacity-0 sm:text-base"
              style={{ transform: "translate3d(0, 105%, 0)" }}
            >
              [BREAK THINGS. BUILD BETTER.]
            </p>
          </div>
        </div>

        {/* Middle: ELSEWHERE links */}
        <div className="contact-trigger col-span-1 flex flex-col gap-3 font-mono text-sm tracking-[0.2em] sm:text-base lg:col-span-3 lg:pt-2">
          <div className="overflow-hidden">
            <span
              className="contact-slot block text-taupe/70 opacity-0"
              style={{ transform: "translate3d(0, 105%, 0)" }}
            >
              ELSEWHERE
            </span>
          </div>
          <ul className="mt-1 flex flex-col gap-3">
            {ELSEWHERE.map((item) => (
              <li key={item.label} className="overflow-hidden">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="VISIT"
                  className="contact-slot inline-flex items-center gap-2 py-1 text-alabaster/90 opacity-0 transition-colors hover:text-taupe sm:py-0"
                  style={{ transform: "translate3d(0, 105%, 0)" }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: STILL CURIOUS? -> READ BLOG */}
        <div className="contact-trigger col-span-1 flex flex-col items-end justify-self-end gap-3 text-right font-mono text-xs tracking-[0.2em] lg:col-span-3 lg:items-start lg:pt-2 lg:text-left">
          <div className="overflow-hidden">
            <span
              className="contact-slot block text-taupe/70 opacity-0"
              style={{ transform: "translate3d(0, 105%, 0)" }}
            >
              STILL CURIOUS?
            </span>
          </div>
          <div className="mt-1 overflow-hidden">
            <a
              href={SITE.blogUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="VISIT"
              className="contact-line group relative inline-block overflow-hidden border border-taupe/55 px-5 py-4 text-xs font-medium text-alabaster transition-colors hover:border-alabaster sm:px-9 sm:py-6 sm:text-base"
              style={{ clipPath: "inset(0 100% 0 0)" }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-burgundy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
              <span className="relative z-10">READ BLOG</span>
            </a>
          </div>
        </div>
      </div>

      <div>
        {/* [START A PROJECT] + email + COPY bar */}
        <div className="contact-trigger flex flex-row gap-2 sm:gap-3">
          <a
            href={`mailto:${SITE.email}`}
            data-cursor-label="MAIL"
            className="contact-line group relative flex min-w-0 flex-1 flex-col items-start justify-center gap-1 overflow-hidden border border-taupe/45 px-4 py-4 font-mono text-[11px] font-medium tracking-[0.14em] transition-colors hover:border-alabaster sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 sm:py-7 sm:text-base sm:tracking-[0.2em]"
            style={{ clipPath: "inset(0 100% 0 0)" }}
          >
            <span
              aria-hidden="true"
              className="contact-fill pointer-events-none absolute inset-0 origin-left bg-burgundy"
              style={{ transform: "scaleX(0)" }}
            />
            <span className="relative z-10 text-alabaster/85 transition-colors group-hover:text-alabaster">
              [START A PROJECT]
            </span>
            <span className="relative z-10 max-w-full truncate text-alabaster uppercase">{SITE.email} ↗</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="contact-line group relative shrink-0 cursor-pointer overflow-hidden border border-taupe/45 px-5 py-4 font-mono text-[11px] font-medium tracking-[0.2em] text-alabaster transition-colors hover:border-alabaster sm:px-14 sm:py-7 sm:text-base"
            style={{ clipPath: "inset(0 100% 0 0)" }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-burgundy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
            <span className="relative z-10 inline-grid overflow-hidden">
              <span
                className={`col-start-1 row-start-1 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
                  copied ? "-translate-y-[115%]" : "translate-y-0"
                }`}
              >
                COPY
              </span>
              <span
                aria-hidden={!copied}
                className={`col-start-1 row-start-1 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
                  copied ? "translate-y-0" : "translate-y-[115%]"
                }`}
              >
                COPIED
              </span>
            </span>
          </button>
        </div>

        {/* Bottom footer bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.18em] text-taupe/75">
          <span>© 2026 R41N.. OR WHATEVER</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="cursor-pointer py-2 -my-2 text-alabaster/80 transition-colors hover:text-alabaster sm:py-0 sm:my-0"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
