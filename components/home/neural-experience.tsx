"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { useNeuralProgress } from "../../hooks/use-neural-progress";
import { getNeuralSceneState, type NeuralChoice } from "../../lib/motion/neural-scene-state";
import { NeuralField } from "./neural-field";

type NeuralExperienceValue = {
  paused: boolean;
  setPaused: (value: boolean) => void;
  choice: NeuralChoice;
  setChoice: (value: NeuralChoice) => void;
};

const NeuralExperienceContext = createContext<NeuralExperienceValue | null>(null);

export function useNeuralExperience() {
  const value = useContext(NeuralExperienceContext);
  if (!value) throw new Error("useNeuralExperience must be used inside NeuralExperience");
  return value;
}

export function NeuralExperience({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  const [choice, setChoice] = useState<NeuralChoice>("unset");
  const { progress, reducedMotion } = useNeuralProgress();
  const scene = getNeuralSceneState({ progress, paused, choice });
  const value = useMemo(
    () => ({ paused, setPaused, choice, setChoice }),
    [paused, choice],
  );

  return (
    <NeuralExperienceContext.Provider value={value}>
      <div className="neural-experience" data-choice={choice} data-paused={paused}>
        <NeuralField scene={scene} reducedMotion={reducedMotion} variant="journey" />
        <div className="neural-experience__content">{children}</div>
      </div>
    </NeuralExperienceContext.Provider>
  );
}
