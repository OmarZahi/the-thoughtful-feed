"use client";

import { type RefObject, useEffect, useState } from "react";
import { getSceneState } from "../lib/motion/scene-state";
import { useReducedMotion } from "./use-reduced-motion";

export function useHomeScene(
  sectionRef: RefObject<HTMLElement | null>,
  segmentStart = 0,
  segmentEnd = 1,
) {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    let frame = 0;
    const measure = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(rect.height - innerHeight, 1);
      const next = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(next);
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
  }, [reducedMotion, sectionRef]);

  const mappedProgress = segmentStart + progress * (segmentEnd - segmentStart);
  return {
    ...getSceneState(mappedProgress),
    sectionProgress: progress,
    reducedMotion,
  };
}
