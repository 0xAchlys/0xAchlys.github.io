"use client";

import { useEffect, useRef } from "react";
import {
  createAnimTracker,
  gpuAnimate,
  type GpuAnimHandle,
  observeScrollCycle,
} from "@/lib/scrollCycle";
import { SPEC_ROWS } from "@/lib/site";

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const triggers = Array.from(el.querySelectorAll<HTMLElement>(".about-trigger"));
    const tracker = createAnimTracker();

    const park = (node: HTMLElement, edge: -1 | 1) => {
      tracker.stop(node);
      node.querySelectorAll<HTMLElement>(".about-slot").forEach((s) => {
        s.style.transform = `translate3d(0, ${edge * 105}%, 0)`;
        s.style.opacity = "0";
      });
      node.querySelectorAll<HTMLElement>(".about-line").forEach((l) => {
        l.style.transform = "scaleX(0)";
      });
      if (node.classList.contains("about-card")) {
        node.style.transform = `translate3d(0, ${edge * 22}px, 0) rotateX(6deg)`;
        node.style.opacity = "0";
      }
    };

    const transition = (node: HTMLElement, phase: "in" | "out", edge: -1 | 1) => {
      tracker.stop(node);
      const entering = phase === "in";
      const op: [number, number] = entering ? [0, 1] : [1, 0];
      const group: GpuAnimHandle[] = [];

      const lines = node.querySelectorAll<HTMLElement>(".about-line");
      if (lines.length) {
        group.push(
          gpuAnimate(
            lines,
            { transform: entering ? ["scaleX(0)", "scaleX(1)"] : ["scaleX(1)", "scaleX(0)"] },
            { duration: entering ? 900 : 650 }
          )
        );
      }

      const slots = node.querySelectorAll<HTMLElement>(".about-slot");
      if (slots.length) {
        const off = `translate3d(0, ${edge * 105}%, 0)`;
        group.push(
          gpuAnimate(
            slots,
            {
              transform: entering ? [off, "translate3d(0, 0, 0)"] : ["translate3d(0, 0, 0)", off],
              opacity: op,
            },
            {
              delay: entering ? 120 : 0,
              stagger: entering ? 95 : 45,
              duration: entering ? 950 : 650,
            }
          )
        );
      }

      if (node.classList.contains("about-card")) {
        const off = `translate3d(0, ${edge * 24}px, 0) rotateX(${entering ? 6 : -6}deg)`;
        group.push(
          gpuAnimate(
            node,
            {
              transform: entering
                ? [off, "translate3d(0, 0, 0) rotateX(0deg)"]
                : ["translate3d(0, 0, 0) rotateX(0deg)", off],
              opacity: op,
            },
            { duration: entering ? 1000 : 650 }
          )
        );
      }

      tracker.track(node, group);
    };

    const disconnect = observeScrollCycle(triggers, {
      onTransition: transition,
      onPark: park,
      onImmediate: (node) => {
        node.querySelectorAll<HTMLElement>(".about-slot").forEach((s) => {
          s.style.transform = "translate3d(0, 0, 0)";
          s.style.opacity = "1";
        });
        node.querySelectorAll<HTMLElement>(".about-line").forEach((l) => {
          l.style.transform = "scaleX(1)";
        });
        if (node.classList.contains("about-card")) {
          node.style.transform = "none";
          node.style.opacity = "1";
        }
      },
    });

    return () => {
      disconnect();
      tracker.stopAll(triggers);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 w-full border-t border-umber/50 px-5 py-14 text-alabaster sm:px-8 sm:py-28 lg:[perspective:1000px]"
    >
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Display header + hairline spec table */}
        <div className="lg:col-span-7">
          <div className="about-trigger mb-10">
            <div className="overflow-hidden">
              <span
                className="about-slot mb-3 block font-mono text-xs tracking-[0.25em] text-taupe opacity-0"
                style={{ transform: "translate3d(0, 105%, 0)" }}
              >
                PROFILE
              </span>
            </div>
            <div className="overflow-hidden">
              <h2
                className="about-slot font-[family-name:var(--font-display)] text-4xl tracking-[0.04em] text-alabaster opacity-0 sm:text-5xl"
                style={{ transform: "translate3d(0, 105%, 0)" }}
              >
                <span className="text-taupe">[</span>R41N<span className="text-taupe">]</span>
              </h2>
            </div>
          </div>

          <dl className="flex flex-col">
            {SPEC_ROWS.map((row) => (
              <div key={row.label} className="about-trigger relative py-4">
                <div className="overflow-hidden">
                  <div
                    className="about-slot grid grid-cols-[76px_1fr] items-baseline gap-4 opacity-0 sm:grid-cols-[96px_1fr]"
                    style={{ transform: "translate3d(0, 105%, 0)" }}
                  >
                    <dt className="font-mono text-xs tracking-[0.2em] text-taupe sm:text-sm">
                      {row.label}
                    </dt>
                    <dd className="font-sans text-sm font-medium tracking-wide text-alabaster sm:text-base">
                      {row.value}
                    </dd>
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="about-line absolute inset-x-0 bottom-0 h-[1px] origin-left bg-umber/50"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            ))}
          </dl>
        </div>

        {/* Right: Glassmorphic overview card */}
        <div
          className="about-trigger about-card relative border border-taupe/30 border-t-2 border-t-burgundy bg-obsidian/92 p-5 opacity-0 sm:bg-obsidian/75 sm:p-8 sm:backdrop-blur-md lg:col-span-5"
          style={{ transform: "translate3d(0, 22px, 0) rotateX(6deg)" }}
        >
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-3 font-mono text-xs text-umber"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 left-3 font-mono text-xs text-umber"
          >
            +
          </span>

          <div className="mb-6 flex items-center font-mono text-xs tracking-[0.2em] sm:text-sm">
            <div className="overflow-hidden">
              <span
                className="about-slot block text-taupe opacity-0"
                style={{ transform: "translate3d(0, 105%, 0)" }}
              >
                OVERVIEW
              </span>
            </div>
          </div>

          <div className="overflow-hidden">
            <p
              className="about-slot font-sans text-base leading-relaxed tracking-wide text-alabaster/90 opacity-0 sm:text-lg"
              style={{ transform: "translate3d(0, 105%, 0)" }}
            >
              Building expressive web interfaces and low-level security tooling.
              Focused on motion craft, clean systems, and breaking things to
              understand how they hold together.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
