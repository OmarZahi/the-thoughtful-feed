import { describe, expect, it } from "vitest";
import { getSceneState } from "../lib/motion/scene-state";

describe("getSceneState", () => {
  it.each([
    [-1, "attention", 0],
    [0.2, "noise", 0.4],
    [0.4, "pause", 0.79],
    [0.5, "lesson", 0.5],
    [0.65, "curriculum", 0.44],
    [0.82, "impact", 0.58],
    [1.5, "pathways", 1],
  ] as const)("maps %s to %s", (progress, id, expectedLocal) => {
    const state = getSceneState(progress);
    expect(state.id).toBe(id);
    expect(state.localProgress).toBeCloseTo(expectedLocal, 2);
    expect(state.progress).toBeGreaterThanOrEqual(0);
    expect(state.progress).toBeLessThanOrEqual(1);
  });
});
