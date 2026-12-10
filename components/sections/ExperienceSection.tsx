"use client";

import { useEffect, useRef } from "react";
import { animate, spring, stagger } from "animejs";
import { MaskedText } from "@/components/ui/MaskedText";
import {
  createAnimTracker,
  observeScrollCycle,
  PORTFOLIO_EASE,
} from "@/lib/scrollCycle";
import { EXPERIENCE_COPY, SITE } from "@/lib/site";

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const triggers = Array.from(el.querySelectorAll<HTMLElement>(".exp-trigger"));
    const tracker = createAnimTracker();
    const bezier = PORTFOLIO_EASE();

    const park = (node: HTMLElement, edge: -1 | 1) => {
      tracker.stop(node);
      node.querySelectorAll<HTMLElement>(".exp-char").forEach((c) => {
        c.style.transform = `translate3d(0, ${edge * 110}%, 0)`;
      });
      node.querySelectorAll<HTMLElement>(".exp-l2-char").forEach((c) => {
        c.style.transform = `translate3d(${edge * 110}%, 0, 0)`;
      });
      node.querySelectorAll<HTMLElement>(".exp-slot").forEach((s) => {
        s.style.transform = `translate3d(0, ${edge * 105}%, 0)`;
        s.style.opacity = "0";
      });
      if (node.classList.contains("exp-card")) {
        node.style.transform = `translate3d(0, ${edge * 28}px, 0) rotate(-4deg)`;
        node.style.opacity = "0";
      }
    };

    const transition = (node: HTMLElement, phase: "in" | "out", edge: -1 | 1) => {
      tracker.stop(node);
      const entering = phase === "in";
      const op: [number, number] = entering ? [0, 1] : [1, 0];
      const group: ReturnType<typeof animate>[] = [];

      const chars = node.querySelectorAll<HTMLElement>(".exp-char");
      if (chars.length) {
        group.push(
          animate(chars, {
            translateY: entering ? [`${edge * 110}%`, "0%"] : ["0%", `${edge * 110}%`],
            delay: stagger(entering ? 28 : 16),
            duration: entering ? 950 : 650,
            ease: bezier,
          })
        );
      }

      const l2Chars = node.querySelectorAll<HTMLElement>(".exp-l2-char");
      if (l2Chars.length) {
        group.push(
          animate(l2Chars, {
            translateX: entering ? [`${edge * 110}%`, "0%"] : ["0%", `${edge * 110}%`],
            duration: entering ? 950 : 650,
            ease: bezier,
          })
        );
      }

      const slots = node.querySelectorAll<HTMLElement>(".exp-slot");
      if (slots.length) {
        group.push(
          animate(slots, {
            translateY: entering ? [`${edge * 105}%`, "0%"] : ["0%", `${edge * 105}%`],
            opacity: op,
            delay: stagger(entering ? 100 : 50),
            duration: entering ? 950 : 650,
            ease: bezier,
          })
        );
      }

      if (node.classList.contains("exp-card")) {
        group.push(
          animate(node, {
            translateY: entering ? [edge * 28, 0] : [0, edge * 28],
            rotate: entering ? [-4, -2] : [-2, -4],
            opacity: op,
            ease: entering ? spring({ bounce: 0.25, duration: 850 }) : bezier,
            ...(entering ? {} : { duration: 600 }),
          })
        );
      }

      tracker.track(node, group);
    };

    const disconnect = observeScrollCycle(triggers, {
      onTransition: transition,
      onPark: park,
      onImmediate: (node) => {
        node.querySelectorAll<HTMLElement>(".exp-slot, .exp-char, .exp-l2-char").forEach((s) => {
          s.style.transform = "translate3d(0, 0, 0)";
          s.style.opacity = "1";
        });
        if (node.classList.contains("exp-card")) {
          node.style.transform = "rotate(-2deg)";
          node.style.opacity = "1";
        }
      },
    });

    const onScroll = () => {
      if (floatRef.current) {
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
        const y = Math.max(Math.min(centerOffset * 0.12, 42), -42);
        floatRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      disconnect();
      window.removeEventListener("scroll", onScroll);
      tracker.stopAll(triggers);
    };
  }, []);

  const handleCardMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!tiltRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltRef.current.style.transform = `rotateX(${-ny * 10}deg) rotateY(${nx * 12}deg)`;
  };

  const handleCardLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <section
      ref={sectionRef}
      style={{ perspective: "1200px" }}
      className="relative z-10 w-full border-t border-umber/50 px-5 py-16 text-alabaster select-none sm:px-8 sm:py-24"
    >
      {/* Subtle burgundy ambient depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_36%_55%,rgba(73,17,28,0.28),transparent_58%)]"
      />

      {/* Top 2 giant solid lines */}
      <div className="exp-trigger relative z-10 flex flex-col">
        {EXPERIENCE_COPY.topLines.map((line, idx) => (
          <h2
            key={line}
            aria-label={line}
            className={`py-[0.28em] font-[family-name:var(--font-display)] text-[clamp(2.4rem,9.6vw,10.2rem)] leading-[1.0] tracking-[-0.02em] text-alabaster ${
              idx > 0 ? "-mt-[0.16em]" : ""
            }`}
          >
            <span className="inline-flex origin-left scale-x-[1.12] scale-y-[1.52]">
              <MaskedText
                text={line}
                charClass="exp-char"
                maskClass="inline-block overflow-hidden"
                spaceClass="w-[0.14em]"
                charStyle={{ transform: "translate3d(0, 110%, 0)" }}
              />
            </span>
          </h2>
        ))}
      </div>

      {/* Bottom split: floating 3D glass-bezel CRT card + right-aligned outlined lines */}
      <div className="relative z-10 mt-6 grid grid-cols-1 items-center gap-10 lg:mt-2 lg:grid-cols-12 lg:gap-10">
        <div className="flex justify-center lg:pointer-events-none lg:absolute lg:-top-16 lg:left-[38%] lg:z-40 lg:-translate-x-1/2">
          <div ref={floatRef} className="w-full max-w-[540px] lg:w-[37vw]">
            <a
              href={SITE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit GitHub profile"
              data-cursor-label="VISIT"
              onPointerMove={handleCardMove}
              onPointerLeave={handleCardLeave}
              className="exp-trigger exp-card group pointer-events-auto relative block w-full opacity-0"
              style={{
                transform: "translate3d(0, 28px, 0) rotate(-4deg)",
                perspective: "900px",
              }}
            >
              <div
                ref={tiltRef}
                className="rounded-sm border border-taupe/60 bg-obsidian/70 p-1.5 shadow-[0_32px_80px_rgba(0,0,0,0.85)] backdrop-blur-md transition-[transform,border-color] duration-200 ease-out group-hover:border-alabaster"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-obsidian">
                  <video
                    src="/assets/meme-clip.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover motion-safe:group-hover:animate-[crt-glitch_0.32s_steps(2)_infinite]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(0,0,0,0.28) 3px)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-burgundy/0 transition-colors duration-150 group-hover:bg-burgundy/20"
                  />
                </div>

                <div className="mt-1.5 flex items-center justify-between px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-taupe">
                  <span>GITHUB · {SITE.handle.toUpperCase()}</span>
                  <span className="inline-flex items-center gap-1.5 text-alabaster/80">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-burgundy ring-1 ring-taupe/50" />
                    OPEN
                  </span>
                </div>
              </div>
            </a>
          </div>
        </div>

        <div className="exp-trigger flex flex-col pt-2 lg:col-span-12 lg:items-end lg:pt-4 lg:text-right">
          {EXPERIENCE_COPY.outlinedLines.map((line, idx) => (
            <p
              key={line}
              aria-label={line}
              className={`py-[0.28em] font-[family-name:var(--font-display)] text-[clamp(2.4rem,9.6vw,10.2rem)] leading-[1.0] tracking-[-0.02em] ${
                idx > 0 ? "-mt-[0.16em]" : ""
              }`}
            >
              <span className="inline-flex origin-right scale-x-[1.24] scale-y-[1.52]">
                <MaskedText
                  text={line}
                  charClass="exp-l2-char"
                  maskClass="-mx-[0.01em] inline-block overflow-hidden px-[0.015em]"
                  spaceClass="w-[0.14em]"
                  charStyle={{
                    transform: "translate3d(110%, 0, 0)",
                    color: "transparent",
                    WebkitTextStroke: "2px var(--palette-taupe)",
                    paintOrder: "stroke fill",
                  }}
                />
              </span>
            </p>
          ))}

          <div className="mt-5 overflow-hidden sm:mt-7">
            <p
              className="exp-slot font-mono text-lg tracking-[0.2em] text-alabaster opacity-0 sm:text-2xl"
              style={{ transform: "translate3d(0, 105%, 0)" }}
            >
              [AND SOMETIMES OUT LOUD]
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
