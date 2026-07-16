export type NeuralChoice = "unset" | "reactive" | "thoughtful";

export type NeuralSceneInput = {
  progress: number;
  paused: boolean;
  choice: NeuralChoice;
};

export type NeuralSceneState = {
  clarity: number;
  jitter: number;
  pressure: number;
  pathStrength: number;
  scatter: number;
  pulseSpeed: number;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function getNeuralSceneState(input: NeuralSceneInput): NeuralSceneState {
  const progress = clamp(input.progress);
  const pauseBoost = input.paused ? 0.28 : 0;
  const thoughtfulBoost = input.choice === "thoughtful" ? 0.3 : 0;
  const clarity = clamp(progress + pauseBoost + thoughtfulBoost);
  const scatter = input.choice === "reactive" ? 1 : Math.max(0, 0.45 - clarity);

  return {
    clarity,
    jitter: Number(Math.max(0.08, 1 - clarity * 0.92).toFixed(3)),
    pressure: Number(Math.max(0, 1 - clarity * 1.25).toFixed(3)),
    pathStrength: Number(clamp(clarity * 0.75 + pauseBoost + thoughtfulBoost).toFixed(3)),
    scatter,
    pulseSpeed: Number(Math.max(0.18, 1.25 - clarity * 0.82).toFixed(3)),
  };
}
