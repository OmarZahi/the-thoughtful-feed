export type SceneId =
  | "attention"
  | "noise"
  | "pause"
  | "lesson"
  | "curriculum"
  | "impact"
  | "pathways";

export type SceneState = {
  id: SceneId;
  index: number;
  progress: number;
  localProgress: number;
};

const boundaries: Array<{ id: SceneId; start: number; end: number }> = [
  { id: "attention", start: 0, end: 0.14 },
  { id: "noise", start: 0.14, end: 0.29 },
  { id: "pause", start: 0.29, end: 0.43 },
  { id: "lesson", start: 0.43, end: 0.57 },
  { id: "curriculum", start: 0.57, end: 0.75 },
  { id: "impact", start: 0.75, end: 0.87 },
  { id: "pathways", start: 0.87, end: 1 },
];

export function getSceneState(input: number): SceneState {
  const progress = Math.min(1, Math.max(0, input));
  const foundIndex = boundaries.findIndex((scene) => progress < scene.end);
  const index = foundIndex < 0 ? boundaries.length - 1 : foundIndex;
  const scene = boundaries[index];
  const localProgress = Math.min(
    1,
    Math.max(0, (progress - scene.start) / (scene.end - scene.start)),
  );

  return { id: scene.id, index, progress, localProgress };
}
