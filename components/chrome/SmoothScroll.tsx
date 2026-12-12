"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      autoRaf: true,
    });
    lenis.scrollTo(0, { immediate: true });

    if (document.documentElement.style.overflow === "hidden") {
      lenis.stop();
    }

    const onEnter = () => {
      lenis.start();
      lenis.resize();
    };
    window.addEventListener("portfolio:enter", onEnter, { once: true });

    return () => {
      window.removeEventListener("portfolio:enter", onEnter);
      lenis.destroy();
    };
  }, []);

  return null;
}
