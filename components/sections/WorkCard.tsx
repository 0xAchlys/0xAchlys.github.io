"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { MaskedText } from "@/components/ui/MaskedText";
import { type RepoItem } from "@/lib/github";
import { gpuAnimate, type GpuAnimHandle } from "@/lib/scrollCycle";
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
    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-taupe sm:gap-3 sm:text-xs sm:tracking-[0.18em]">
      <span className="break-all">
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] tracking-[0.14em] text-taupe sm:gap-6 sm:text-xs sm:tracking-[0.18em]">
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

    const anims: GpuAnimHandle[] = [];

    if (outTitles?.length) {
      anims.push(
        gpuAnimate(
          outTitles,
          {
            transform: [
              "translate3d(0, 0, 0) rotateX(0deg)",
              `translate3d(0, ${-dir * 110}%, -24px) rotateX(${-dir * 38}deg)`,
            ],
            opacity: [1, 0],
          },
          { stagger: 16, duration: 580 }
        )
      );
    }

    if (inTitles?.length) {
      anims.push(
        gpuAnimate(
          inTitles,
          {
            transform: [
              `translate3d(0, ${dir * 110}%, -24px) rotateX(${dir * 38}deg)`,
              "translate3d(0, 0, 0) rotateX(0deg)",
            ],
            opacity: [0.15, 1],
          },
          { stagger: 20, duration: 750 }
        )
      );
    }

    if (outReels?.length) {
      anims.push(
        gpuAnimate(
          outReels,
          {
            transform: ["translate3d(0, 0, 0)", `translate3d(0, ${-dir * 105}%, 0)`],
            opacity: [1, 0],
          },
          { stagger: 50, duration: 600 }
        )
      );
    }

    if (inReels?.length) {
      anims.push(
        gpuAnimate(
          inReels,
          {
            transform: [`translate3d(0, ${dir * 105}%, 0)`, "translate3d(0, 0, 0)"],
            opacity: [0.2, 1],
          },
          { stagger: 50, duration: 680 }
        )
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
          style={{ transformStyle: "preserve-3d" }}
          className="pointer-events-none absolute -top-4 left-3 z-20 whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(1.5rem,7.5vw,1.875rem)] tracking-[-0.03em] text-alabaster uppercase sm:top-10 sm:-left-14 sm:text-6xl sm:[transform:translateZ(56px)] md:text-7xl"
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
          className="relative flex min-h-[260px] w-full flex-col justify-end rounded-xl border border-taupe/45 border-t-2 border-t-burgundy bg-obsidian/92 p-5 pt-12 shadow-[0_16px_40px_rgba(0,0,0,0.8)] sm:aspect-[16/9] sm:min-h-0 sm:bg-obsidian/85 sm:p-10 sm:pt-10 sm:shadow-[0_32px_90px_rgba(0,0,0,0.9)] sm:backdrop-blur-md"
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
                    {previous.description || ""}
                  </p>
                ) : null
              }
              currNode={
                <p className="max-w-2xl font-sans text-base leading-relaxed text-alabaster/90 sm:text-xl">
                  {current.description || " "}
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
      <div className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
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
          className="inline-flex min-h-11 shrink-0 items-center font-mono text-sm tracking-[0.2em] text-alabaster transition-colors hover:text-taupe"
        >
          VISIT REPO ↗
        </a>
      </div>
    </div>
  );
}
