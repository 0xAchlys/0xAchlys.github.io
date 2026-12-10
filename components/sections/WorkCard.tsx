"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { MaskedText } from "@/components/ui/MaskedText";
import { type RepoItem } from "@/lib/github";
import { PORTFOLIO_EASE } from "@/lib/scrollCycle";
import { SITE } from "@/lib/site";

function ReelSlot({
  prevKey,
  currKey,
  prevNode,
  currNode,
}: {
  prevKey: string | number | null;
  currKey: string | number;
  prevNode: ReactNode;
  currNode: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      {prevNode !== null && (
        <div
          key={`out-${prevKey}-${currKey}`}
          aria-hidden="true"
          className="work-reel-out pointer-events-none absolute inset-0"
        >
          {prevNode}
        </div>
      )}
      <div key={`in-${currKey}`} className="work-reel-in relative">
        {currNode}
      </div>
    </div>
  );
}

function RepoMeta({ repo }: { repo: RepoItem }) {
  return (
    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.18em] text-taupe">
      <span>
        github.com/{SITE.handle}/{repo.name}
      </span>
      {repo.language && (
        <span className="bg-burgundy px-2.5 py-0.5 text-[11px] text-alabaster">
          {repo.language.toUpperCase()}
        </span>
      )}
    </div>
  );
}

function RepoStats({ repo }: { repo: RepoItem }) {
  return (
    <div className="flex items-center gap-6 font-mono text-xs tracking-[0.18em] text-taupe">
      <span>★ {repo.stargazers_count} STARS</span>
      <span>⑂ {repo.forks_count} FORKS</span>
      <span className="ml-auto">
        {new Date(repo.pushed_at)
          .toLocaleDateString("en-US", { month: "short", year: "numeric" })
          .toUpperCase()}
      </span>
    </div>
  );
}

export default function WorkCard({ list }: { list: RepoItem[] }) {
  const [slide, setSlide] = useState<{
    active: number;
    prev: number | null;
    dir: 1 | -1;
  }>({ active: 0, prev: null, dir: 1 });
  const [paused, setPaused] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const safeActive = Math.min(slide.active, Math.max(list.length - 1, 0));
  const safePrev =
    slide.prev !== null && slide.prev < list.length && slide.prev !== safeActive
      ? slide.prev
      : null;
  const current = list[safeActive] ?? list[0];
  const previous = safePrev !== null ? list[safePrev] : null;
  const dir = slide.dir;

  const switchTo = (nextIdx: number, direction: 1 | -1) => {
    setSlide((s) =>
      s.active === nextIdx ? s : { active: nextIdx, prev: s.active, dir: direction }
    );
  };

  // Auto-increment through projects every 4.5s unless hovered or reduced-motion
  useEffect(() => {
    if (list.length <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setSlide((s) => ({
        active: (s.active + 1) % list.length,
        prev: s.active,
        dir: 1,
      }));
    }, 4500);

    return () => window.clearInterval(id);
  }, [list.length, paused]);

  // Continuous directional reel transition on project switch
  useEffect(() => {
    if (safePrev === null) return;

    const outTitles = titleRef.current?.querySelectorAll<HTMLElement>(".work-title-out");
    const inTitles = titleRef.current?.querySelectorAll<HTMLElement>(".work-title-in");
    const outReels = cardRef.current?.querySelectorAll<HTMLElement>(".work-reel-out");
    const inReels = cardRef.current?.querySelectorAll<HTMLElement>(".work-reel-in");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      outTitles?.forEach((el) => (el.style.opacity = "0"));
      outReels?.forEach((el) => (el.style.opacity = "0"));
      return;
    }

    const bezier = PORTFOLIO_EASE();
    const anims: ReturnType<typeof animate>[] = [];

    if (outTitles?.length) {
      anims.push(
        animate(outTitles, {
          translateY: ["0%", `${-dir * 110}%`],
          rotateX: [0, -dir * 38],
          translateZ: [0, -24],
          opacity: [1, 0],
          delay: stagger(16),
          duration: 580,
          ease: bezier,
        })
      );
    }

    if (inTitles?.length) {
      anims.push(
        animate(inTitles, {
          translateY: [`${dir * 110}%`, "0%"],
          rotateX: [dir * 38, 0],
          translateZ: [-24, 0],
          opacity: [0.15, 1],
          delay: stagger(20),
          duration: 750,
          ease: bezier,
        })
      );
    }

    if (outReels?.length) {
      anims.push(
        animate(outReels, {
          translateY: ["0%", `${-dir * 105}%`],
          opacity: [1, 0],
          delay: stagger(50),
          duration: 600,
          ease: bezier,
        })
      );
    }

    if (inReels?.length) {
      anims.push(
        animate(inReels, {
          translateY: [`${dir * 105}%`, "0%"],
          opacity: [0.2, 1],
          delay: stagger(50),
          duration: 680,
          ease: bezier,
        })
      );
    }

    return () => {
      anims.forEach((a) => a.pause());
    };
  }, [safeActive, safePrev, dir, current.id]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ transformStyle: "preserve-3d" }}
    >
      <div className="relative" style={{ transformStyle: "preserve-3d" }}>
        {/* Overlapping repo title (continuous per-char 3D floating reel) */}
        <h3
          ref={titleRef}
          aria-label={current.name}
          style={{ transform: "translateZ(56px)", transformStyle: "preserve-3d" }}
          className="relative z-20 mb-3 whitespace-nowrap font-[family-name:var(--font-display)] text-3xl tracking-[-0.03em] text-alabaster uppercase sm:absolute sm:top-10 sm:-left-14 sm:mb-0 sm:text-6xl md:text-7xl"
        >
          {previous && (
            <span
              key={`tout-${previous.id}-${current.id}`}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 origin-left scale-x-[0.94] scale-y-[1.32] whitespace-nowrap"
            >
              <MaskedText
                text={previous.name}
                charClass="work-title-out"
                maskClass="inline-block overflow-hidden py-[0.06em]"
              />
            </span>
          )}
          <span
            key={`tin-${current.id}`}
            className="relative block origin-left scale-x-[0.94] scale-y-[1.32] whitespace-nowrap"
          >
            <MaskedText
              text={current.name}
              charClass="work-title-in"
              maskClass="inline-block overflow-hidden py-[0.06em]"
            />
          </span>
        </h3>

        {/* Single Big Card */}
        <div
          ref={cardRef}
          className="relative flex aspect-[16/9] w-full flex-col justify-end rounded-xl border border-taupe/45 border-t-2 border-t-burgundy bg-obsidian/85 p-6 shadow-[0_32px_90px_rgba(0,0,0,0.9)] backdrop-blur-md sm:p-10"
        >
          <div className="absolute top-4 right-5 flex items-center gap-1.5 font-mono text-sm tracking-[0.2em] text-alabaster/80 sm:text-base">
            <ReelSlot
              prevKey={previous?.id ?? null}
              currKey={current.id}
              prevNode={
                safePrev !== null ? String(safePrev + 1).padStart(2, "0") : null
              }
              currNode={String(safeActive + 1).padStart(2, "0")}
            />
            <span>/ {String(list.length).padStart(2, "0")}</span>
          </div>

          <div className="flex flex-col gap-4 sm:gap-5">
            <ReelSlot
              prevKey={previous?.id ?? null}
              currKey={current.id}
              prevNode={previous ? <RepoMeta repo={previous} /> : null}
              currNode={<RepoMeta repo={current} />}
            />

            <ReelSlot
              prevKey={previous?.id ?? null}
              currKey={current.id}
              prevNode={
                previous ? (
                  <p className="max-w-2xl font-sans text-base leading-relaxed text-alabaster/90 sm:text-xl">
                    {previous.description ||
                      "Open-source security tooling and engineering repository."}
                  </p>
                ) : null
              }
              currNode={
                <p className="max-w-2xl font-sans text-base leading-relaxed text-alabaster/90 sm:text-xl">
                  {current.description ||
                    "Open-source security tooling and engineering repository."}
                </p>
              }
            />

            <div className="border-t border-umber/40 pt-3">
              <ReelSlot
                prevKey={previous?.id ?? null}
                currKey={current.id}
                prevNode={previous ? <RepoStats repo={previous} /> : null}
                currNode={<RepoStats repo={current} />}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 5-button sliding window [ ← ] [ prev ] [ current ] [ next ] [ → ] + VISIT REPO */}
      <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 font-mono text-sm font-medium sm:text-base">
          {list.length > 1 ? (
            (() => {
              const prevIdx = (safeActive - 1 + list.length) % list.length;
              const nextIdx = (safeActive + 1) % list.length;
              const btnBase =
                "flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-umber/60 bg-obsidian/60 text-alabaster/80 transition-colors hover:border-alabaster hover:text-alabaster";

              return (
                <>
                  <button
                    type="button"
                    onClick={() => switchTo(prevIdx, -1)}
                    aria-label="Previous project"
                    className={btnBase}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTo(prevIdx, -1)}
                    aria-label={`Project ${String(prevIdx + 1).padStart(2, "0")}`}
                    className={btnBase}
                  >
                    {String(prevIdx + 1).padStart(2, "0")}
                  </button>
                  <span
                    aria-current="true"
                    className="flex h-11 w-11 items-center justify-center rounded-md border border-alabaster bg-alabaster font-semibold text-obsidian"
                  >
                    {String(safeActive + 1).padStart(2, "0")}
                  </span>
                  <button
                    key={`next-${safeActive}-${list.length}`}
                    type="button"
                    onClick={() => switchTo(nextIdx, 1)}
                    aria-label={`Next project ${String(nextIdx + 1).padStart(2, "0")}`}
                    className={`relative overflow-hidden ${btnBase}`}
                  >
                    <span>{String(nextIdx + 1).padStart(2, "0")}</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-alabaster motion-reduce:hidden"
                      style={{
                        animation: "next-fill 4.5s linear forwards",
                        animationPlayState: paused ? "paused" : "running",
                      }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTo(nextIdx, 1)}
                    aria-label="Next project"
                    className={btnBase}
                  >
                    →
                  </button>
                </>
              );
            })()
          ) : (
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-alabaster bg-alabaster font-semibold text-obsidian">
              {String(safeActive + 1).padStart(2, "0")}
            </span>
          )}
        </div>

        <a
          href={current.html_url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-label="VISIT"
          className="shrink-0 font-mono text-sm tracking-[0.2em] text-alabaster transition-colors hover:text-taupe"
        >
          VISIT REPO ↗
        </a>
      </div>
    </div>
  );
}
