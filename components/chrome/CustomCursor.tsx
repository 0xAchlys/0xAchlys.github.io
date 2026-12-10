"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="pointer"]';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const visibleRef = useRef(false);
  const interactiveRef = useRef(false);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return;

    const enableId = requestAnimationFrame(() => setEnabled(true));

    let rafId = 0;
    let lastTime = performance.now();
    let stretch = 0;
    let angle = 0;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const k = 1 - Math.exp(-14 * dt);
      const sk = 1 - Math.exp(-12 * dt);

      current.current.x = lerp(current.current.x, target.current.x, k);
      current.current.y = lerp(current.current.y, target.current.y, k);

      const dx = target.current.x - current.current.x;
      const dy = target.current.y - current.current.y;
      const speed = Math.hypot(dx, dy);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (ringRef.current) {
        const targetStretch = interactiveRef.current ? 0 : Math.min(speed / 95, 0.36);
        stretch = lerp(stretch, targetStretch, sk);
        if (speed > 0.5 && !interactiveRef.current) {
          angle = Math.atan2(dy, dx) * (180 / Math.PI);
        }
        const rot = interactiveRef.current ? 0 : angle;
        const sx = 1 + stretch;
        const sy = 1 - stretch * 0.45;
        ringRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${sx}, ${sy})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;

      if (!visibleRef.current) {
        current.current.x = e.clientX;
        current.current.y = e.clientY;
        visibleRef.current = true;
        setVisible(true);
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;

      const labeledEl = el.closest<HTMLElement>("[data-cursor-label]");
      if (labeledEl) {
        interactiveRef.current = true;
        setLabel(labeledEl.dataset.cursorLabel || "VIEW");
        setHovering(true);
        return;
      }

      const isInteractive = Boolean(el.closest(INTERACTIVE_SELECTOR));
      interactiveRef.current = isInteractive;
      setLabel(null);
      setHovering(isInteractive);
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onLeave = () => {
      visibleRef.current = false;
      interactiveRef.current = false;
      setVisible(false);
      setPressed(false);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(enableId);
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[60] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Velocity-stretched negative lens (backdrop-invert) + taupe ring */}
      <div ref={ringRef} className="fixed top-0 left-0 will-change-transform">
        <div
          className={`flex items-center justify-center overflow-hidden rounded-full border backdrop-invert transition-[width,height,border-color,background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            label
              ? "h-7 w-[72px] border-taupe/80 bg-burgundy/85 text-alabaster backdrop-invert-0"
              : hovering
                ? "h-12 w-12 border-alabaster/70 bg-transparent"
                : "h-7 w-7 border-taupe/70 bg-transparent"
          } ${pressed ? "scale-85" : "scale-100"}`}
        >
          <span
            className={`font-mono text-[10px] font-medium tracking-[0.2em] uppercase transition-opacity duration-200 ${
              label ? "opacity-100" : "opacity-0"
            }`}
          >
            {label ?? ""}
          </span>
        </div>
      </div>

      {/* Instant burgundy center pip */}
      <div ref={dotRef} className="fixed top-0 left-0 will-change-transform">
        <div
          className={`h-1.5 w-1.5 rounded-full bg-burgundy ring-1 ring-alabaster/50 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            label || hovering ? "scale-0 opacity-0" : pressed ? "scale-75 opacity-100" : "scale-100 opacity-100"
          }`}
        />
      </div>
    </div>
  );
}
