"use client";

import { useEffect, useRef } from "react";
import { MaskedText } from "@/components/ui/MaskedText";
import {
  createAnimTracker,
  gpuAnimate,
  type GpuAnimHandle,
  observeScrollCycle,
  PORTFOLIO_EASE_CSS,
  SPRING_EASE_CSS,
} from "@/lib/scrollCycle";
import { EXPERIENCE_COPY, SITE } from "@/lib/site";

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const triggers = Array.from(el.querySelectorAll<HTMLElement>(".exp-trigger"));
    const tracker = createAnimTracker();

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
      const group: GpuAnimHandle[] = [];

      const chars = node.querySelectorAll<HTMLElement>(".exp-char");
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

      const l2Chars = node.querySelectorAll<HTMLElement>(".exp-l2-char");
      if (l2Chars.length) {
        const off = `translate3d(${edge * 110}%, 0, 0)`;
        group.push(
          gpuAnimate(
            l2Chars,
            { transform: entering ? [off, "translate3d(0, 0, 0)"] : ["translate3d(0, 0, 0)", off] },
            { duration: entering ? 950 : 650 }
          )
        );
      }

      const slots = node.querySelectorAll<HTMLElement>(".exp-slot");
      if (slots.length) {
        const off = `translate3d(0, ${edge * 105}%, 0)`;
        group.push(
          gpuAnimate(
            slots,
            {
              transform: entering ? [off, "translate3d(0, 0, 0)"] : ["translate3d(0, 0, 0)", off],
              opacity: op,
            },
            { stagger: entering ? 100 : 50, duration: entering ? 950 : 650 }
          )
        );
      }

      if (node.classList.contains("exp-card")) {
        const off = `translate3d(0, ${edge * 28}px, 0) rotate(-4deg)`;
        const settled = "translate3d(0, 0, 0) rotate(-2deg)";
        group.push(
          gpuAnimate(
            node,
            {
              transform: entering ? [off, settled] : [settled, off],
              opacity: op,
            },
            {
              duration: entering ? 850 : 600,
              easing: entering ? SPRING_EASE_CSS : PORTFOLIO_EASE_CSS,
            }
          )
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

    let rafId = 0;
    let lastY = Number.NaN;
    const updateFloat = () => {
      rafId = 0;
      if (!floatRef.current) return;
      if (window.innerWidth < 640) {
        if (lastY !== 0) {
          lastY = 0;
          floatRef.current.style.transform = "";
        }
        return;
      }
      const rect = el.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
      const y = Math.max(Math.min(centerOffset * 0.12, 42), -42);
      if (y === lastY) return;
      lastY = y;
      floatRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateFloat);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateFloat();

    const video = videoRef.current;
    const videoIo = video
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;
            if (entry.isIntersecting) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          },
          { threshold: 0.05 }
        )
      : null;
    if (video && videoIo) videoIo.observe(video);

    return () => {
      cancelAnimationFrame(rafId);
      disconnect();
      videoIo?.disconnect();
      window.removeEventListener("scroll", onScroll);
      tracker.stopAll(triggers);
    };
  }, []);

  const handleCardMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || !tiltRef.current) return;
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
      className="relative z-10 w-full border-t border-umber/50 px-5 py-16 text-alabaster select-none sm:px-8 sm:py-24 lg:[perspective:1200px]"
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
            className={`py-[0.28em] font-[family-name:var(--font-display)] text-[clamp(2.4rem,12.2vw,10.2rem)] leading-[1.0] tracking-[-0.02em] text-alabaster sm:text-[clamp(2.4rem,9.6vw,10.2rem)] ${idx > 0 ? "-mt-[0.16em]" : ""
              }`}
          >
            <span className="inline-flex origin-left scale-y-[1.52] sm:scale-x-[1.12]">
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
      <div className="relative z-10 mt-0 grid grid-cols-1 items-center gap-0 lg:mt-2 lg:grid-cols-12 lg:gap-10">
        <div className="relative z-20 -mt-4 -mb-5 flex justify-start pl-1 sm:justify-center sm:pl-0 lg:pointer-events-none lg:absolute lg:-top-16 lg:left-[38%] lg:z-40 lg:my-0 lg:-translate-x-1/2">
          <div ref={floatRef} className="w-[56%] max-w-[220px] will-change-transform sm:w-full sm:max-w-[540px] lg:w-[37vw]">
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
              }}
            >
              <div
                ref={tiltRef}
                className="rounded-sm border border-taupe/60 bg-obsidian/92 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.75)] group-hover:border-alabaster sm:bg-obsidian/70 sm:shadow-[0_32px_80px_rgba(0,0,0,0.85)] sm:backdrop-blur-md sm:transition-[transform,border-color] sm:duration-200 sm:ease-out"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-obsidian">
                  <video
                    ref={videoRef}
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
                </div>
              </div>
            </a>
          </div>
        </div>

        <div className="exp-trigger flex flex-col items-end pt-2 text-right lg:col-span-12 lg:pt-4">
          {EXPERIENCE_COPY.outlinedLines.map((line, idx) => (
            <p
              key={line}
              aria-label={line}
              className={`py-[0.28em] font-[family-name:var(--font-display)] text-[clamp(2.6rem,13.6vw,10.2rem)] leading-[1.0] tracking-[-0.02em] sm:text-[clamp(2.4rem,9.6vw,10.2rem)] ${idx > 0 ? "-mt-[0.16em]" : ""
                }`}
            >
              <span className="inline-flex origin-right scale-y-[1.52] [-webkit-text-stroke:1.25px_var(--palette-taupe)] sm:scale-x-[1.24] sm:[-webkit-text-stroke:2px_var(--palette-taupe)]">
                <MaskedText
                  text={line}
                  charClass="exp-l2-char"
                  maskClass="-mx-[0.01em] inline-block overflow-hidden px-[0.015em]"
                  spaceClass="w-[0.14em]"
                  charStyle={{
                    transform: "translate3d(110%, 0, 0)",
                    color: "transparent",
                    paintOrder: "stroke fill",
                  }}
                />
              </span>
            </p>
          ))}

          <div className="mt-5 overflow-hidden sm:mt-7">
            <p
              className="exp-slot font-mono text-sm tracking-[0.16em] text-alabaster opacity-0 sm:text-2xl sm:tracking-[0.2em]"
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
