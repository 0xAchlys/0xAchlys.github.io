"use client";

import { useEffect, useRef, useState } from "react";
import { MaskedText } from "@/components/ui/MaskedText";
import { FALLBACK_REPOS, fetchPublicRepos, type RepoItem } from "@/lib/github";
import { gpuAnimate, type GpuAnimHandle } from "@/lib/scrollCycle";
import WorkCard from "./WorkCard";

export default function WorkSection() {
  const [repos, setRepos] = useState<RepoItem[]>([]);

  const sectionRef = useRef<HTMLElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const bottomHalfRef = useRef<HTMLDivElement>(null);
  const devIconRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPublicRepos()
      .then((list) => {
        if (!cancelled) setRepos(list);
      })
      .catch(() => {
        if (!cancelled) setRepos(FALLBACK_REPOS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Scroll-scrubbed sequence:
  // 1) 0..45%: MY PROJECTS splits + 3D </> spins to reveal [SELECTED PROJECTS]
  // 2) 35..85%: MY PROJECTS dims to 0.35 and the big card rolls up on a circular 3D arc
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isMobile = window.innerWidth < 640;
    const applyProgress = (progress: number) => {
      const p1 = Math.min(progress / 0.45, 1);
      const p2 = Math.min(Math.max((progress - 0.35) / 0.5, 0), 1);

      const shift = p1 * 34;
      const scaleY = isMobile ? 2.05 : 1.68;
      if (topHalfRef.current) {
        topHalfRef.current.style.transform = `translate3d(0, -${shift}px, 0) scale(1.08, ${scaleY})`;
      }
      if (devIconRef.current) {
        const rotY = progress * 360;
        const rotX = Math.sin(progress * Math.PI) * 18;
        devIconRef.current.style.transform = `translate3d(0, -${shift}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
      }
      if (bottomHalfRef.current) {
        bottomHalfRef.current.style.transform = `translate3d(0, ${shift}px, 0) scale(1.08, ${scaleY})`;
      }
      if (subRef.current) {
        subRef.current.style.opacity = String(Math.min(p1 * 1.5, 1));
      }
      if (headerRef.current) {
        headerRef.current.style.opacity = String(1 - p2 * 0.65);
        headerRef.current.style.transform = `translate3d(0, 0, 0) scale(${1 - p2 * 0.06})`;
      }
      if (fadeRef.current) {
        fadeRef.current.style.opacity = String(Math.min(p2 * 2.5, 1));
        fadeRef.current.style.pointerEvents = p2 > 0.5 ? "auto" : "none";
      }
      if (stageRef.current) {
        if (p2 >= 1) {
          stageRef.current.style.transform = "none";
        } else {
          const e = 1 - Math.pow(1 - p2, 2);
          const radius = isMobile ? 1200 : 820;
          const deg = (1 - e) * 34;
          stageRef.current.style.transform = `translate3d(0, 0, ${-radius}px) rotateX(${-deg}deg) translate3d(0, 0, ${radius}px)`;
        }
      }
    };

    if (reduced) {
      applyProgress(1);
      return;
    }

    let rafId = 0;
    let lastProgress = -1;
    let maxScroll = Math.max(el.offsetHeight - window.innerHeight, 1);
    const updateScroll = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / maxScroll, 0), 1);
      if (progress === lastProgress) return;
      lastProgress = progress;
      applyProgress(progress);
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScroll);
    };
    const onResize = () => {
      isMobile = window.innerWidth < 640;
      maxScroll = Math.max(el.offsetHeight - window.innerHeight, 1);
      lastProgress = -1;
      onScroll();
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Scroll-triggered solid-typography intro for MY PROJECTS (per-char vertical stagger)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const getPairs = () => [
      topHalfRef.current?.querySelectorAll<HTMLElement>(".work-headline-char"),
      bottomHalfRef.current?.querySelectorAll<HTMLElement>(".work-headline-char"),
    ];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      getPairs().forEach((chars) =>
        chars?.forEach((c) => (c.style.transform = "translate3d(0, 0, 0)"))
      );
      return;
    }

    let anims: GpuAnimHandle[] = [];

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (anims.length) return;
          getPairs().forEach((chars) => {
            if (!chars?.length) return;
            anims.push(
              gpuAnimate(
                chars,
                { transform: ["translate3d(0, 110%, 0)", "translate3d(0, 0, 0)"] },
                { stagger: 28, duration: 950 }
              )
            );
          });
        } else {
          anims.forEach((a) => a.pause());
          anims = [];
          getPairs().forEach((chars) =>
            chars?.forEach((c) => (c.style.transform = "translate3d(0, 110%, 0)"))
          );
        }
      },
      { threshold: 0.08 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      anims.forEach((a) => a.pause());
    };
  }, []);

  const list = repos.length ? repos : FALLBACK_REPOS;

  return (
    <section
      ref={sectionRef}
      className="relative z-10 h-[215svh] w-full border-t border-umber/50 text-alabaster select-none"
    >
      <div
        style={{ perspective: "1200px" }}
        className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden px-5 sm:px-8"
      >
        {/* Subtle burgundy ambient depth glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(73,17,28,0.32),transparent_58%)]"
        />

        {/* Background split headline + scroll-interactive 3D </> symbol */}
        <div
          ref={headerRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5 sm:px-8"
        >
          <div className="relative flex w-full max-w-6xl items-center justify-center whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(3.1rem,14.8vw,13.5rem)] leading-[1.05] tracking-[-0.02em] text-alabaster sm:text-[clamp(3.3rem,14.2vw,13.5rem)]">
            <div
              ref={topHalfRef}
              className="w-full origin-center text-center will-change-transform"
              style={{
                clipPath: "inset(0 0 50% 0)",
                transform: "scale(1.08, 1.68)",
              }}
            >
              <MaskedText
                text="MY PROJECTS"
                charClass="work-headline-char"
                maskClass="-mx-[0.05em] inline-block overflow-hidden px-[0.05em]"
                spaceClass="w-[0.22em]"
                charStyle={{ transform: "translate3d(0, 110%, 0)" }}
              />
            </div>

            <div
              ref={bottomHalfRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full origin-center text-center will-change-transform"
              style={{
                clipPath: "inset(50% 0 0 0)",
                transform: "scale(1.08, 1.68)",
              }}
            >
              <MaskedText
                text="MY PROJECTS"
                charClass="work-headline-char"
                maskClass="-mx-[0.05em] inline-block overflow-hidden px-[0.05em]"
                spaceClass="w-[0.22em]"
                charStyle={{ transform: "translate3d(0, 110%, 0)" }}
              />
            </div>

            {/* Scroll-interactive 3D </> coding symbol */}
            <div
              className="pointer-events-none absolute -top-10 right-[2%] z-20 sm:-top-14 sm:right-[4%]"
              style={{ perspective: "600px" }}
            >
              <div
                ref={devIconRef}
                aria-hidden="true"
                className="relative font-[family-name:var(--font-display)] text-4xl leading-none tracking-tight will-change-transform sm:text-6xl"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-alabaster"
                  style={{ transform: "translateZ(-6px)" }}
                >
                  {"</>"}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-taupe"
                  style={{ transform: "translateZ(-3px)" }}
                >
                  {"</>"}
                </span>
                <span className="relative block text-burgundy drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
                  {"</>"}
                </span>
              </div>
            </div>

            <p
              ref={subRef}
              className="pointer-events-none absolute z-10 font-mono text-xs tracking-[0.25em] text-alabaster opacity-0 sm:text-sm"
            >
              [SELECTED PROJECTS]
            </p>
          </div>
        </div>

        {/* One big centered showcase card + bottom numbered indicators */}
        <div
          ref={fadeRef}
          className="relative z-20 mx-auto w-full max-w-[780px] opacity-0"
          style={{ perspective: "1200px", pointerEvents: "none" }}
        >
          <div
            ref={stageRef}
            className="will-change-transform"
            style={{
              transform: "translate3d(0, 0, -820px) rotateX(-34deg) translate3d(0, 0, 820px)",
              transformStyle: "preserve-3d",
            }}
          >
            <WorkCard list={list} />
          </div>
        </div>
      </div>
    </section>
  );
}
