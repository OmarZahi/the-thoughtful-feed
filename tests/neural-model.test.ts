import { describe, expect, it } from "vitest";
import { buildNeuralNetwork } from "../lib/motion/neural-model";

describe("buildNeuralNetwork", () => {
  it("creates a deterministic normalized network", () => {
    const network = buildNeuralNetwork(32, 17);

    expect(network).toEqual(buildNeuralNetwork(32, 17));
    expect(network.nodes).toHaveLength(32);
    expect(network.branches.length).toBeGreaterThan(31);
    for (const node of network.nodes) {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(1);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeLessThanOrEqual(1);
      expect(node.depth).toBeGreaterThan(0);
    }
    for (const branch of network.branches) {
      expect(branch.from).not.toBe(branch.to);
      expect(branch.controlX).toBeGreaterThanOrEqual(0);
      expect(branch.controlX).toBeLessThanOrEqual(1);
      expect(branch.controlY).toBeGreaterThanOrEqual(0);
      expect(branch.controlY).toBeLessThanOrEqual(1);
    }
  });
});
