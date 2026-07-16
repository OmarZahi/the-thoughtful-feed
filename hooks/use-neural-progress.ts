"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export function useNeuralProgress() {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(0.72);
      return;
    }
    let frame = 0;
    const measure = () => {
      const total = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
      setProgress(Math.min(1, Math.max(0, scrollY / total)));
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [reducedMotion]);

  return { progress, reducedMotion };
}
