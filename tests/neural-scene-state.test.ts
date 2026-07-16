import { describe, expect, it } from "vitest";
import { getNeuralSceneState } from "../lib/motion/neural-scene-state";

describe("getNeuralSceneState", () => {
  it("moves from noisy pressure to stable clarity", () => {
    expect(getNeuralSceneState({ progress: 0, paused: false, choice: "unset" })).toMatchObject({
      clarity: 0,
      jitter: 1,
      pressure: 1,
    });
    expect(getNeuralSceneState({ progress: 1, paused: false, choice: "thoughtful" })).toMatchObject({
      clarity: 1,
      jitter: 0.08,
      pressure: 0,
      pathStrength: 1,
    });
  });

  it("lets pause and choice alter the pathway", () => {
    const baseline = getNeuralSceneState({ progress: 0.3, paused: false, choice: "unset" });
    const paused = getNeuralSceneState({ progress: 0.3, paused: true, choice: "unset" });
    const reactive = getNeuralSceneState({ progress: 0.55, paused: false, choice: "reactive" });

    expect(paused.jitter).toBeLessThan(baseline.jitter);
    expect(paused.pathStrength).toBeGreaterThan(baseline.pathStrength);
    expect(reactive.scatter).toBe(1);
  });
});
