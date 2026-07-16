"use client";

import type { NeuralSceneState } from "../../lib/motion/neural-scene-state";

export function NeuralField({
  variant,
}: {
  scene: NeuralSceneState;
  reducedMotion: boolean;
  variant: "journey" | "accent";
}) {
  return <canvas className={`neural-field neural-field--${variant}`} aria-hidden="true" />;
}
