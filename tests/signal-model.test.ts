import { describe, expect, it } from "vitest";
import { buildSignals } from "../lib/motion/signal-model";

describe("buildSignals", () => {
  it("is deterministic and keeps every signal normalized", () => {
    const first = buildSignals(24, 17);

    expect(first).toEqual(buildSignals(24, 17));
    expect(first).toHaveLength(24);
    for (const signal of first) {
      expect(signal.x).toBeGreaterThanOrEqual(0);
      expect(signal.x).toBeLessThanOrEqual(1);
      expect(signal.y).toBeGreaterThanOrEqual(0);
      expect(signal.y).toBeLessThanOrEqual(1);
      expect(signal.depth).toBeGreaterThan(0);
    }
  });
});
