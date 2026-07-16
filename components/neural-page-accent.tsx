"use client";

import { useReducedMotion } from "../hooks/use-reduced-motion";
import { getNeuralSceneState } from "../lib/motion/neural-scene-state";
import { NeuralField } from "./home/neural-field";

export function NeuralPageAccent() {
  const reducedMotion = useReducedMotion();
  const scene = getNeuralSceneState({
    progress: 0.82,
    paused: true,
    choice: "thoughtful",
  });

  return <NeuralField scene={scene} reducedMotion={reducedMotion} variant="accent" />;
}
