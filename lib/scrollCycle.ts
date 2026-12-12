export type ScrollZone = "above" | "in" | "below";

export const PORTFOLIO_EASE_CSS = "cubic-bezier(0.77, 0, 0.175, 1)";
export const SPRING_EASE_CSS = "cubic-bezier(0.34, 1.4, 0.64, 1)";
export const HOVER_EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

export interface GpuAnimHandle {
  pause(): void;
}

/**
 * Runs transform/opacity/clip-path animations via native WAAPI so they
 * execute on the browser GPU compositor thread at native display refresh rate.
 */
export function gpuAnimate(
  targets: Iterable<HTMLElement> | HTMLElement | null | undefined,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  {
    duration,
    delay = 0,
    stagger = 0,
    easing = PORTFOLIO_EASE_CSS,
    onComplete,
  }: {
    duration: number;
    delay?: number;
    stagger?: number;
    easing?: string;
    onComplete?: () => void;
  }
): GpuAnimHandle {
  const list = !targets
    ? []
    : targets instanceof HTMLElement
      ? [targets]
      : Array.from(targets);
  if (!list.length) return { pause: () => {} };

  const anims: Animation[] = [];
  let stopped = false;

  list.forEach((el, i) => {
    const anim = el.animate(keyframes, {
      duration,
      delay: delay + i * stagger,
      easing,
      fill: "both",
    });
    anim.onfinish = () => {
      if (stopped) return;
      try {
        anim.commitStyles();
      } catch {
        // Element detached or hidden
      }
      anim.cancel();
      if (onComplete && i === list.length - 1) onComplete();
    };
    anims.push(anim);
  });

  return {
    pause() {
      stopped = true;
      for (const anim of anims) {
        try {
          anim.commitStyles();
        } catch {
          // Element detached or idle
        }
        anim.cancel();
      }
    },
  };
}

export function createAnimTracker() {
  const map = new WeakMap<HTMLElement, GpuAnimHandle[]>();

  return {
    stop(node: HTMLElement) {
      map.get(node)?.forEach((a) => a.pause());
      map.delete(node);
    },
    track(node: HTMLElement, anims: GpuAnimHandle[]) {
      map.set(node, anims);
    },
    stopAll(nodes: HTMLElement[]) {
      nodes.forEach((n) => {
        map.get(n)?.forEach((a) => a.pause());
        map.delete(n);
      });
    },
  };
}

interface ScrollCycleOptions {
  onTransition: (node: HTMLElement, phase: "in" | "out", edge: -1 | 1) => void;
  onPark?: (node: HTMLElement, edge: -1 | 1) => void;
  onImmediate: (node: HTMLElement) => void;
  rootMargin?: string;
}

/**
 * Observes elements across a 3-zone viewport band (above / in / below) so
 * enter and exit animations form a continuous bidirectional scroll loop.
 */
export function observeScrollCycle(
  elements: HTMLElement[],
  {
    onTransition,
    onPark,
    onImmediate,
    rootMargin = "-10% 0px -10% 0px",
  }: ScrollCycleOptions
): () => void {
  if (!elements.length) return () => {};

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach(onImmediate);
    return () => {};
  }

  const zones = new WeakMap<HTMLElement, ScrollZone>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        const prev = zones.get(node);
        const topEdge = entry.rootBounds?.top ?? 0;
        const isAbove = entry.boundingClientRect.top < topEdge;

        if (entry.isIntersecting) {
          if (prev === "in") continue;
          zones.set(node, "in");
          onTransition(node, "in", 1);
        } else {
          const nextZone: ScrollZone = isAbove ? "above" : "below";
          const edge: -1 | 1 = isAbove ? -1 : 1;
          if (prev === "in") {
            zones.set(node, nextZone);
            onTransition(node, "out", edge);
          } else if (prev === undefined) {
            zones.set(node, nextZone);
            onPark?.(node, edge);
          }
        }
      }
    },
    { threshold: 0.01, rootMargin }
  );

  elements.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
