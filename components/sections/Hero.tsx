"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { MaskedText } from "@/components/ui/MaskedText";
import { gpuAnimate, type GpuAnimHandle } from "@/lib/scrollCycle";

const LINE_1 = "CREATIVE DEVELOPER";
const LINE_2 = "CYBERSECURITY ENTHUSIAST";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const enteredRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = rootRef.current;
    if (!root) return;

    const l1Chars = root.querySelectorAll<HTMLElement>(".hero-l1-char");
    const l2Chars = root.querySelectorAll<HTMLElement>(".hero-l2-char");
    const metaEls = root.querySelectorAll<HTMLElement>(".hero-meta");
    const bgEl = root.querySelector<HTMLElement>(".hero-bg");
    const parallaxEl = root.querySelector<HTMLElement>(".hero-parallax");

    const resetHidden = () => {
      l1Chars.forEach((el) => {
        el.style.transform = "translate3d(0, 110%, 0)";
      });
      l2Chars.forEach((el) => {
        el.style.transform = "translate3d(110%, 0, 0)";
      });
      metaEls.forEach((el) => {
        el.style.opacity = "0";
      });
    };

    const showStatic = () => {
      l1Chars.forEach((el) => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
      l2Chars.forEach((el) => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
      metaEls.forEach((el) => {
        el.style.opacity = "1";
      });
      if (bgEl) {
        bgEl.style.opacity = "1";
        bgEl.style.transform = "scale(1)";
      }
    };

    if (reduced) {
      showStatic();
      return;
    }

    let anims: GpuAnimHandle[] = [];
    const stopEntrance = () => {
      anims.forEach((a) => a.pause());
      anims = [];
    };

    const playEntrance = () => {
      stopEntrance();
      resetHidden();
      if (bgEl) {
        bgEl.style.opacity = "0";
        bgEl.style.transform = "scale(1.06)";
        anims.push(
          gpuAnimate(
            bgEl,
            { transform: ["scale(1.06)", "scale(1)"], opacity: [0, 1] },
            { duration: 1200 }
          )
        );
      }
      anims.push(
        gpuAnimate(metaEls, { opacity: [0, 1] }, { duration: 750, delay: bgEl ? 250 : 0 }),
        gpuAnimate(
          l1Chars,
          { transform: ["translate3d(0, 110%, 0)", "translate3d(0, 0, 0)"] },
          { duration: 950, delay: bgEl ? 450 : 200, stagger: 32 }
        ),
        gpuAnimate(
          l2Chars,
          { transform: ["translate3d(110%, 0, 0)", "translate3d(0, 0, 0)"] },
          { duration: 950, delay: bgEl ? 750 : 500 }
        )
      );
    };

    const onEnter = () => {
      enteredRef.current = true;
      playEntrance();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !enteredRef.current) return;
        if (entry.isIntersecting) {
          playEntrance();
        } else {
          stopEntrance();
          resetHidden();
        }
      },
      { threshold: 0.15 }
    );

    let heroHeight = root.offsetHeight;
    const onResize = () => {
      heroHeight = root.offsetHeight;
    };
    let rafId = 0;
    let lastY = -1;
    const onScroll = () => {
      if (rafId || !parallaxEl) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const y = Math.min(Math.max(window.scrollY, 0), heroHeight) * 0.25;
        if (y === lastY) return;
        lastY = y;
        parallaxEl.style.transform = `translate3d(0, ${y}px, 0) scale(1.12)`;
      });
    };

    observer.observe(root);
    window.addEventListener("portfolio:enter", onEnter, { once: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("portfolio:enter", onEnter);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stopEntrance();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={rootRef}
      className="relative -mt-14 flex min-h-svh w-full flex-col justify-between overflow-hidden p-5 text-alabaster select-none sm:-mt-16 sm:p-8"
    >
      {/* Original-color photo with light dim + lower scrim for text legibility */}
      <div
        aria-hidden="true"
        className="hero-bg pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-0 will-change-[transform,opacity]"
        style={{ transform: "scale(1.06)" }}
      >
        <div
          className="hero-parallax absolute inset-0 will-change-transform"
          style={{ transform: "translate3d(0, 0, 0) scale(1.12)" }}
        >
          <Image
            src="/assets/selfimage.jpeg"
            alt=""
            fill
            priority
            sizes="100vw"
            quality={80}
            className="object-cover object-[50%_10%]"
          />
          <div className="absolute inset-0 bg-obsidian/50" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent sm:h-[56%]" />
      </div>

      <div />

      {/* Bottom-anchored display block (2+2 left-aligned stack on mobile, 2 single lines on desktop) */}
      <div className="relative z-10 mt-auto flex w-full flex-col pb-4 sm:pb-8">
        <h1
          aria-label={LINE_1}
          className="overflow-hidden py-[0.24em] font-[family-name:var(--font-display)] text-[clamp(2.75rem,15.5vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-alabaster sm:py-[0.14em] sm:text-[clamp(2rem,12.6vw,22rem)] sm:leading-[1.02]"
        >
          <span className="inline-flex flex-wrap origin-left scale-y-[1.18] sm:flex-nowrap sm:scale-y-[1.28] sm:whitespace-nowrap">
            <MaskedText
              text={LINE_1}
              charClass="hero-l1-char"
              maskClass="-mx-[0.04em] -my-[0.06em] inline-block overflow-hidden px-[0.04em] py-[0.06em]"
              spaceClass="basis-full h-0 sm:basis-auto sm:h-auto sm:w-[0.22em]"
              charStyle={{ transform: "translate3d(0, 110%, 0)" }}
            />
          </span>
        </h1>

        <p
          aria-label={LINE_2}
          className="mt-2 overflow-hidden py-[0.24em] font-[family-name:var(--font-display)] text-[clamp(1.95rem,10.8vw,3.25rem)] leading-[0.98] tracking-[0.015em] sm:-mt-3 sm:py-[0.14em] sm:text-[clamp(1.4rem,8.6vw,15rem)] sm:leading-[1.02]"
        >
          <span className="inline-flex flex-wrap origin-left scale-y-[1.18] [-webkit-text-stroke:1.25px_var(--palette-taupe)] sm:flex-nowrap sm:scale-y-[1.28] sm:whitespace-nowrap sm:[-webkit-text-stroke:2px_var(--palette-taupe)]">
            <MaskedText
              text={LINE_2}
              charClass="hero-l2-char"
              maskClass="-mx-[0.04em] -my-[0.06em] inline-block overflow-hidden px-[0.04em] py-[0.06em]"
              spaceClass="basis-full h-0 sm:basis-auto sm:h-auto sm:w-[0.22em]"
              charStyle={{
                transform: "translate3d(110%, 0, 0)",
                color: "transparent",
                paintOrder: "stroke fill",
              }}
            />
          </span>
        </p>

        <div className="hero-meta mt-20 flex justify-end font-mono text-sm tracking-[0.18em] text-alabaster opacity-0 sm:mt-7 sm:pr-20 sm:text-2xl sm:tracking-[0.2em]">
          <span>[FULL-TIME THINKER]</span>
        </div>
      </div>

      <div className="relative z-10" />
    </section>
  );
}
