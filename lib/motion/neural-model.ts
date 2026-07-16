export type NeuralHue = "signal" | "pressure" | "clarity";

export type NeuralNode = {
  id: number;
  x: number;
  y: number;
  radius: number;
  depth: number;
  phase: number;
  hue: NeuralHue;
};

export type NeuralBranch = {
  id: number;
  from: number;
  to: number;
  controlX: number;
  controlY: number;
  width: number;
  speed: number;
  phase: number;
};

export type NeuralNetwork = {
  nodes: NeuralNode[];
  branches: NeuralBranch[];
};

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function buildNeuralNetwork(nodeCount: number, seed: number): NeuralNetwork {
  const next = seededRandom(seed);
  const hues: NeuralHue[] = ["signal", "signal", "pressure", "clarity"];
  const nodes = Array.from({ length: nodeCount }, (_, id): NeuralNode => ({
    id,
    x: next(),
    y: next(),
    radius: 2.4 + next() * 5.6,
    depth: 0.38 + next() * 0.62,
    phase: next() * Math.PI * 2,
    hue: hues[Math.floor(next() * hues.length)],
  }));

  const branches: NeuralBranch[] = [];
  const seen = new Set<string>();
  for (const node of nodes) {
    const nearest = nodes
      .filter((candidate) => candidate.id !== node.id)
      .map((candidate) => ({
        candidate,
        distance: Math.hypot(candidate.x - node.x, candidate.y - node.y),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, node.id % 3 === 0 ? 3 : 2);

    for (const { candidate } of nearest) {
      const from = Math.min(node.id, candidate.id);
      const to = Math.max(node.id, candidate.id);
      const key = `${from}:${to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const start = nodes[from];
      const end = nodes[to];
      branches.push({
        id: branches.length,
        from,
        to,
        controlX: clamp((start.x + end.x) / 2 + (next() - 0.5) * 0.12),
        controlY: clamp((start.y + end.y) / 2 + (next() - 0.5) * 0.12),
        width: 0.45 + next() * 1.25,
        speed: 0.08 + next() * 0.17,
        phase: next(),
      });
    }
  }

  return { nodes, branches };
}

export function getPrimaryPath(network: NeuralNetwork) {
  const adjacency = new Map<number, { nodeId: number; branchId: number }[]>();
  for (const node of network.nodes) adjacency.set(node.id, []);
  for (const branch of network.branches) {
    adjacency.get(branch.from)?.push({ nodeId: branch.to, branchId: branch.id });
    adjacency.get(branch.to)?.push({ nodeId: branch.from, branchId: branch.id });
  }

  const unvisited = new Set(network.nodes.map((node) => node.id));
  let largestComponent: number[] = [];
  while (unvisited.size > 0) {
    const first = Math.min(...unvisited);
    const component: number[] = [];
    const queue = [first];
    unvisited.delete(first);
    while (queue.length > 0) {
      const nodeId = queue.shift();
      if (nodeId === undefined) break;
      component.push(nodeId);
      for (const neighbor of adjacency.get(nodeId) ?? []) {
        if (!unvisited.delete(neighbor.nodeId)) continue;
        queue.push(neighbor.nodeId);
      }
    }
    if (
      component.length > largestComponent.length ||
      (component.length === largestComponent.length &&
        component[0] < (largestComponent[0] ?? Number.POSITIVE_INFINITY))
    ) {
      largestComponent = component;
    }
  }

  const componentNodes = network.nodes.filter((node) => largestComponent.includes(node.id));
  if (componentNodes.length === 0) return new Set<number>();
  const start = componentNodes.reduce((best, node) =>
    node.x < best.x || (node.x === best.x && node.id < best.id) ? node : best,
  );
  const target = componentNodes.reduce((best, node) =>
    node.x > best.x || (node.x === best.x && node.id < best.id) ? node : best,
  );
  const queue = [start.id];
  const visited = new Set(queue);
  const previous = new Map<number, { nodeId: number; branchId: number }>();
  while (queue.length > 0 && !visited.has(target.id)) {
    const nodeId = queue.shift();
    if (nodeId === undefined) break;
    const neighbors = [...(adjacency.get(nodeId) ?? [])].sort(
      (a, b) => a.branchId - b.branchId,
    );
    for (const neighbor of neighbors) {
      if (visited.has(neighbor.nodeId)) continue;
      visited.add(neighbor.nodeId);
      previous.set(neighbor.nodeId, { nodeId, branchId: neighbor.branchId });
      queue.push(neighbor.nodeId);
    }
  }

  const path = new Set<number>();
  let nodeId = target.id;
  while (nodeId !== start.id) {
    const step = previous.get(nodeId);
    if (!step) break;
    path.add(step.branchId);
    nodeId = step.nodeId;
  }
  return path;
}
