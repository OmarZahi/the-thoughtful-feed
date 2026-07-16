export type Signal = {
  x: number;
  y: number;
  radius: number;
  depth: number;
  speed: number;
  hue: number;
  phase: number;
};

function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function buildSignals(count: number, seed: number): Signal[] {
  const next = random(seed);
  const hues = [258, 9, 151, 45, 201];

  return Array.from({ length: count }, () => ({
    x: next(),
    y: next(),
    radius: 2 + next() * 8,
    depth: 0.35 + next() * 0.9,
    speed: 0.2 + next() * 0.5,
    hue: hues[Math.floor(next() * hues.length)],
    phase: next() * Math.PI * 2,
  }));
}
