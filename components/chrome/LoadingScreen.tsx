"use client";

import { useEffect, useRef, useState } from "react";
import { createTimeline, spring, stagger } from "animejs";
import { gpuAnimate } from "@/lib/scrollCycle";

const DURATION_MS = 3000;
const REEL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

function DigitReel({
  reelRef,
  outlined = false,
  alignRight = false,
}: {
  reelRef: (el: HTMLSpanElement | null) => void;
  outlined?: boolean;
  alignRight?: boolean;
}) {
  const strokeStyle = outlined
    ? {
      color: "transparent",
      WebkitTextStroke: "1.5px var(--palette-alabaster)",
    }
    : undefined;

  return (
    <span
      className={`inline-block h-[1.05em] overflow-hidden px-[0.05em] leading-[1.05] ${alignRight ? "text-right" : "text-center"
        }`}
    >
      <span ref={reelRef} className="flex flex-col will-change-transform">
        {REEL_DIGITS.map((d, i) => (
          <span key={i} className="block h-[1.05em] leading-[1.05]" style={strokeStyle}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function WelcomeSnapshot({ timeText }: { timeText: string }) {
  return (
    <>
      <div />
      <div className="mx-auto flex flex-col items-start">
        <span className="mb-6 font-mono text-xs tracking-widest text-taupe tabular-nums">
          {timeText}
        </span>
        <div className="relative h-[1.05em] overflow-hidden px-2 origin-center scale-y-[1.85] font-[family-name:var(--font-display)] text-[clamp(3.75rem,18vw,11.5rem)] leading-[1.05] sm:scale-y-[1.4] sm:text-[clamp(3.25rem,15vw,11.5rem)]">
          <div className="flex items-center justify-center tracking-[-0.01em] text-alabaster">
            WELCOME
          </div>
        </div>
      </div>
      <div className="flex h-6 items-center justify-center font-mono text-xs tracking-[0.2em]">
        <span className="px-3 py-1 text-taupe">[ CLICK TO ENTER ]</span>
      </div>
    </>
  );
}

export default function LoadingScreen() {
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const leftSnapRef = useRef<HTMLDivElement>(null);
  const rightSnapRef = useRef<HTMLDivElement>(null);
  const counterLayerRef = useRef<HTMLDivElement>(null);
  const welcomeRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const exitingRef = useRef(false);

  const hReels = useRef<(HTMLSpanElement | null)[]>([null, null]);
  const tReels = useRef<(HTMLSpanElement | null)[]>([null, null]);
  const oReels = useRef<(HTMLSpanElement | null)[]>([null, null]);

  useEffect(() => {
    document.documentElement.style.overflow = gone ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [gone]);

  useEffect(() => {
    let lastTimerText = "";
    const applyFrame = (val: number, time: number) => {
      const clamped = Math.min(Math.max(val, 0), 100);
      const onesOffset = clamped >= 100 ? 0 : clamped % 10;
      const tensBase = Math.floor(clamped / 10) % 10;
      const tensCarry = onesOffset >= 9 ? onesOffset - 9 : 0;
      const tensOffset = clamped >= 100 ? 0 : tensBase + tensCarry;
      const hundredsOffset = clamped >= 99 ? Math.min(clamped - 99, 1) : 0;

      const setY = (els: (HTMLSpanElement | null)[], offset: number) => {
        const y = `translate3d(0, -${offset * 1.05}em, 0)`;
        for (const el of els) {
          if (el) el.style.transform = y;
        }
      };

      setY(hReels.current, hundredsOffset);
      setY(tReels.current, tensOffset);
      setY(oReels.current, onesOffset);

      if (fillRef.current) {
        fillRef.current.style.clipPath = `inset(${100 - clamped}% 0 0 0)`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamped / 100})`;
      }
      if (timerRef.current) {
        const nextText = `T+${time.toFixed(2).padStart(5, "0")}`;
        if (nextText !== lastTimerText) {
          lastTimerText = nextText;
          timerRef.current.textContent = nextText;
        }
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = requestAnimationFrame(() => {
        applyFrame(100, DURATION_MS / 1000);
        if (counterLayerRef.current) {
          counterLayerRef.current.style.transform = "translateY(-105%)";
        }
        if (welcomeRef.current) {
          welcomeRef.current
            .querySelectorAll<HTMLElement>(".welcome-char")
            .forEach((el) => {
              el.style.transform = "translateY(0%)";
            });
        }
        setReady(true);
      });
      return () => cancelAnimationFrame(id);
    }

    const state = { val: 0, time: 0 };
    const tl = createTimeline({ defaults: { ease: "out(3)" } });

    if (stageRef.current) {
      tl.add(stageRef.current, {
        translateY: [20, 0],
        rotateX: [10, 0],
        opacity: [0, 1],
        duration: 550,
      });
    }

    tl.add(
      state,
      {
        val: 100,
        time: DURATION_MS / 1000,
        duration: DURATION_MS,
        ease: "inOut(3)",
        onUpdate: () => applyFrame(state.val, state.time),
        onComplete: () => applyFrame(100, DURATION_MS / 1000),
      },
      stageRef.current ? "-=250" : 0
    );

    // 500ms pause at 100, then slide 100 out & stagger WELCOME character-by-character
    if (counterLayerRef.current && welcomeRef.current) {
      const chars = welcomeRef.current.querySelectorAll(".welcome-char");
      tl.add(
        counterLayerRef.current,
        {
          translateY: ["0%", "-105%"],
          duration: 450,
          ease: "out(4)",
        },
        "+=500"
      ).add(
        chars,
        {
          translateY: ["110%", "0%"],
          delay: stagger(45),
          ease: spring({ bounce: 0.32, duration: 550 }),
          onComplete: () => setReady(true),
        },
        "-=450"
      );
    }

    return () => {
      tl.pause();
    };
  }, []);

  useEffect(() => {
    if (!ready || !ctaRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const anim = gpuAnimate(
      ctaRef.current,
      { transform: ["translate3d(0, 8px, 0)", "translate3d(0, 0, 0)"], opacity: [0, 1] },
      { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    return () => {
      anim.pause();
    };
  }, [ready]);

  const enter = () => {
    if (!ready || exitingRef.current) return;
    exitingRef.current = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leftCurtain = leftCurtainRef.current;
    const rightCurtain = rightCurtainRef.current;
    if (reduced || !leftCurtain || !rightCurtain || !stageRef.current) {
      setGone(true);
      return;
    }

    // 500ms sleep after click, swap to split-curtain snapshots, then GPU curtain split + page fade-in
    window.setTimeout(() => {
      const shell = document.getElementById("page-shell");
      if (shell) shell.style.opacity = "0";
      if (stageRef.current) stageRef.current.style.opacity = "0";
      if (ctaWrapRef.current) ctaWrapRef.current.style.opacity = "0";
      if (leftSnapRef.current) leftSnapRef.current.style.opacity = "1";
      if (rightSnapRef.current) rightSnapRef.current.style.opacity = "1";
      window.dispatchEvent(new Event("portfolio:enter"));

      const ease = "cubic-bezier(0.65, 0, 0.35, 1)";
      gpuAnimate(
        leftCurtain,
        { transform: ["translate3d(0%, 0, 0)", "translate3d(-100%, 0, 0)"] },
        { duration: 1200, easing: ease }
      );
      gpuAnimate(
        rightCurtain,
        { transform: ["translate3d(0%, 0, 0)", "translate3d(100%, 0, 0)"] },
        { duration: 1200, easing: ease, onComplete: () => setGone(true) }
      );
      if (shell) {
        gpuAnimate(shell, { opacity: [0, 1] }, { duration: 1200, easing: ease });
      }
    }, 500);
  };

  useEffect(() => {
    if (!ready) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Loading portfolio"
      onClick={ready ? enter : undefined}
      style={{ perspective: "1200px" }}
      className={`fixed inset-0 z-50 flex flex-col justify-between p-6 text-alabaster select-none sm:p-10 ${ready ? "cursor-pointer" : ""
        }`}
    >
      {/* Split left/right curtain panels with clipped text halves */}
      <div
        ref={leftCurtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-1/2 overflow-hidden bg-obsidian will-change-transform"
      >
        <div
          ref={leftSnapRef}
          style={{ opacity: 0 }}
          className="flex h-full w-screen flex-col justify-between p-6 sm:p-10"
        >
          <WelcomeSnapshot timeText={`T+${(DURATION_MS / 1000).toFixed(2).padStart(5, "0")}`} />
        </div>
      </div>
      <div
        ref={rightCurtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 w-1/2 overflow-hidden bg-obsidian will-change-transform"
      >
        <div
          ref={rightSnapRef}
          style={{ opacity: 0 }}
          className="flex h-full w-screen -translate-x-1/2 flex-col justify-between p-6 sm:p-10"
        >
          <WelcomeSnapshot timeText={`T+${(DURATION_MS / 1000).toFixed(2).padStart(5, "0")}`} />
        </div>
      </div>

      <div className="relative z-10" />

      <div ref={stageRef} className="relative z-10 mx-auto flex flex-col items-start will-change-transform">
        <span
          ref={timerRef}
          className="mb-6 font-mono text-xs tracking-widest text-taupe tabular-nums"
        >
          T+00.00
        </span>

        <div
          aria-live="polite"
          aria-label={ready ? "Welcome" : "Loading"}
          className="relative h-[1.05em] overflow-hidden px-2 origin-center scale-y-[1.85] font-[family-name:var(--font-display)] text-[clamp(3.75rem,18vw,11.5rem)] leading-[1.05] sm:scale-y-[1.4] sm:text-[clamp(3.25rem,15vw,11.5rem)]"
        >
          {/* WELCOME text in normal flow with per-character slide */}
          <div
            ref={welcomeRef}
            className="pointer-events-none flex items-center justify-center tracking-[-0.01em] text-alabaster"
          >
            {"WELCOME".split("").map((ch, i) => (
              <span
                key={i}
                className="welcome-char inline-block"
                style={{ transform: "translateY(110%)" }}
              >
                {ch}
              </span>
            ))}
          </div>

          {/* 000 -> 100 odometer centered inside the same mask */}
          <div
            ref={counterLayerRef}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="relative">
              <div className="flex items-center -space-x-[0.09em]" aria-hidden="true">
                <DigitReel
                  reelRef={(el) => {
                    hReels.current[0] = el;
                  }}
                  outlined
                  alignRight
                />
                <DigitReel
                  reelRef={(el) => {
                    tReels.current[0] = el;
                  }}
                  outlined
                />
                <DigitReel
                  reelRef={(el) => {
                    oReels.current[0] = el;
                  }}
                  outlined
                />
              </div>

              <div
                ref={fillRef}
                className="pointer-events-none absolute inset-0 flex items-center -space-x-[0.09em] text-alabaster"
                style={{ clipPath: "inset(100% 0 0 0)" }}
              >
                <DigitReel
                  reelRef={(el) => {
                    hReels.current[1] = el;
                  }}
                  alignRight
                />
                <DigitReel
                  reelRef={(el) => {
                    tReels.current[1] = el;
                  }}
                />
                <DigitReel
                  reelRef={(el) => {
                    oReels.current[1] = el;
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={ctaWrapRef}
        className="relative z-10 flex h-6 items-center justify-center font-mono text-xs tracking-[0.2em]"
      >
        {ready ? (
          <button
            ref={ctaRef}
            type="button"
            onClick={enter}
            className="cursor-pointer rounded-sm px-3 py-1 text-taupe transition-colors duration-200 hover:bg-burgundy/60 hover:text-alabaster"
          >
            [ CLICK TO ENTER ]
          </button>
        ) : (
          <div aria-hidden="true" className="h-[2px] w-40 overflow-hidden bg-umber/50 sm:w-52">
            <div ref={barRef} className="h-full w-full origin-left bg-alabaster will-change-transform" style={{ transform: "scaleX(0)" }} />
          </div>
        )}
      </div>
    </div>
  );
}
