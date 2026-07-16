"use client";

import { useRef } from "react";
import { useHomeScene } from "../../hooks/use-home-scene";
import { DraggableSignal } from "./draggable-signal";
import { useNeuralExperience } from "./neural-experience";
import { PauseExperience } from "./pause-experience";

export function LivingSignalStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const scene = useHomeScene(sectionRef, 0.14, 0.429);
  const neural = useNeuralExperience();
  const inPauseScene = scene.id === "pause" || scene.reducedMotion;
  const paused = neural.paused || inPauseScene;

  return (
    <section
      className="living-story"
      ref={sectionRef}
      data-scene={paused ? "pause" : "noise"}
      aria-labelledby="living-story-title"
    >
      <div className="living-story__sticky">
        <div className="site-shell living-story__grid">
          <div className="living-story__copy">
            <p className="eyebrow">From reaction to intention</p>
            <h2 id="living-story-title">
              The feed moves fast. <em>Young people can learn to pause.</em>
            </h2>
            <p>
              We turn everyday online pressure into moments students can notice,
              discuss, and navigate with confidence.
            </p>
            <div className="living-story__signal-wrap">
              <DraggableSignal />
              <span aria-hidden="true">Move the signal</span>
            </div>
          </div>
          <PauseExperience onPauseChange={neural.setPaused} />
        </div>
        <div className="living-story__progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${scene.sectionProgress})` }} />
        </div>
      </div>
    </section>
  );
}
