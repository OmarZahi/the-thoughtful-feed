import { describe, expect, it } from "vitest";
import { buildNeuralNetwork, getPrimaryPath } from "../lib/motion/neural-model";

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

  it.each([
    [68, 17],
    [34, 17],
    [22, 31],
    [13, 31],
  ])("selects a deterministic connected primary path for %i nodes", (count, seed) => {
    const network = buildNeuralNetwork(count, seed);
    const primaryPath = getPrimaryPath(network);
    const selected = network.branches.filter((branch) => primaryPath.has(branch.id));
    const pathNodes = new Set(selected.flatMap((branch) => [branch.from, branch.to]));
    const reached = new Set<number>();
    const queue = selected[0] ? [selected[0].from] : [];

    while (queue.length > 0) {
      const nodeId = queue.shift();
      if (nodeId === undefined || reached.has(nodeId)) continue;
      reached.add(nodeId);
      for (const branch of selected) {
        if (branch.from === nodeId && !reached.has(branch.to)) queue.push(branch.to);
        if (branch.to === nodeId && !reached.has(branch.from)) queue.push(branch.from);
      }
    }

    expect(primaryPath).toEqual(getPrimaryPath(buildNeuralNetwork(count, seed)));
    expect(primaryPath.size).toBeGreaterThan(0);
    expect(reached).toEqual(pathNodes);
  });
});
