# Neural Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform The Thoughtful Feed into a continuous, interactive neural journey that moves from chaotic signals to coherent pathways while preserving clear educational content and honest scientific language.

**Architecture:** Replace the decorative particle field with a deterministic 2D neural-network model and one fixed homepage canvas driven by normalized scroll, pause, and lesson-choice state. A small client provider coordinates those inputs without per-frame React updates, while supporting pages reuse a quiet canvas accent inside their existing page heroes.

**Tech Stack:** Next.js 16, React 19, TypeScript 5.9, HTML Canvas 2D, CSS, Vitest, Testing Library, vinext, Sites hosting

## Global Constraints

- Use the existing 2D canvas system; do not add WebGL or third-party rendering dependencies.
- Keep the landing-page section order: hero, pause, lesson, curriculum, goals, pathways.
- Frame neural strengthening as an educational and visual metaphor, never as clinical repair or verified biological change.
- Keep canvas decorative and `aria-hidden`; semantic content and controls remain in the DOM.
- Respect `prefers-reduced-motion` with a calm static network and no automatic drift, parallax, or traveling pulses.
- Cap device pixel ratio at `2`, use fewer nodes on viewports below `700px`, and stop animation while the document is hidden.
- Preserve early-stage labels for targets, partners, team, curriculum development, and evaluation.
- Publish privately only after tests, lint, build, server-render checks, live route checks, and a committed source state pass.

---

## File Map

### New files

- `lib/motion/neural-model.ts` — deterministic nodes, branches, and pulse metadata.
- `lib/motion/neural-scene-state.ts` — normalized chaos-to-clarity visual state.
- `hooks/use-neural-progress.ts` — document scroll progress and reduced-motion state.
- `components/home/neural-experience.tsx` — shared pause, choice, and clarity state for the homepage.
- `components/home/neural-field.tsx` — fixed or contained 2D neural renderer.
- `components/neural-page-accent.tsx` — quiet supporting-page neural visual.
- `tests/neural-model.test.ts` — model determinism and normalization.
- `tests/neural-scene-state.test.ts` — state interpolation and interaction overrides.
- `tests/neural-experience.test.tsx` — homepage data flow and fallback behavior.
- `tests/neural-page-accent.test.tsx` — supporting-page decorative rendering.

### Modified files

- `app/page.tsx` — wrap all homepage sections in `NeuralExperience`.
- `app/globals.css` — neural environment, translucent surfaces, section transitions, and responsive/reduced-motion styles.
- `components/home/attention-hero.tsx` — remove the old particle field and introduce the neural entry copy layer.
- `components/home/living-signal-story.tsx` — consume global neural state instead of rendering a local field.
- `components/home/pause-experience.tsx` — send pause state into the shared neural experience.
- `components/home/lesson-scenario.tsx` — send reactive or thoughtful choice into the shared neural experience.
- `components/home/curriculum-constellation.tsx` — expose neural-pathway semantics through DOM classes and state.
- `components/home/first-year-goals.tsx` — style target cards as stable neural hubs.
- `components/home/audience-pathways.tsx` — style audience paths as branches from the coherent network.
- `components/page-hero.tsx` — replace the CSS orbit with `NeuralPageAccent`.
- `tests/setup.ts` — add canvas line, curve, gradient, and visibility mocks.
- `tests/home-hero.test.tsx` — assert the neural entry and existing stable actions.
- `tests/pause-experience.test.tsx` — assert shared pause-state propagation.
- `tests/home-learning.test.tsx` — assert reactive and thoughtful neural choices.
- `tests/home-journey.test.tsx` — assert the complete neural journey shell.
- `tests/rendered-html.test.mjs` — assert all public routes remain free of unsupported scientific claims.

### Removed files

- `components/home/signal-field.tsx` — superseded by `NeuralField` after integration passes.
- `lib/motion/signal-model.ts` — superseded by `neural-model` after its existing test is replaced.
- `tests/signal-model.test.ts` — replaced by deterministic neural-model coverage.

---

### Task 1: Deterministic Neural Model

**Files:**
- Create: `lib/motion/neural-model.ts`
- Create: `tests/neural-model.test.ts`
- Modify: `tests/setup.ts`

**Interfaces:**
- Produces: `buildNeuralNetwork(nodeCount: number, seed: number): NeuralNetwork`
- Produces: `NeuralNode`, `NeuralBranch`, and `NeuralNetwork` types.
- Later tasks consume normalized node coordinates, quadratic branch controls, pulse speeds, phases, depth, and hue roles.

- [ ] **Step 1: Extend the canvas test double and write the failing model test**

Add these methods to `canvasContext` in `tests/setup.ts`:

```ts
moveTo: vi.fn(),
lineTo: vi.fn(),
quadraticCurveTo: vi.fn(),
stroke: vi.fn(),
save: vi.fn(),
restore: vi.fn(),
createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
lineWidth: 1,
strokeStyle: "",
globalAlpha: 1,
```

Create `tests/neural-model.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `npm run test:unit -- tests/neural-model.test.ts`  
Expected: FAIL because `lib/motion/neural-model.ts` does not exist.

- [ ] **Step 3: Implement the deterministic model**

Create `lib/motion/neural-model.ts`:

```ts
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
```

- [ ] **Step 4: Run the model test**

Run: `npm run test:unit -- tests/neural-model.test.ts`  
Expected: 1 test passes.

- [ ] **Step 5: Commit the model**

```bash
git add lib/motion/neural-model.ts tests/neural-model.test.ts tests/setup.ts
git commit -m "feat: model deterministic neural networks"
```

---

### Task 2: Neural Scene State and Homepage Controller

**Files:**
- Create: `lib/motion/neural-scene-state.ts`
- Create: `hooks/use-neural-progress.ts`
- Create: `components/home/neural-experience.tsx`
- Create: `tests/neural-scene-state.test.ts`
- Create: `tests/neural-experience.test.tsx`

**Interfaces:**
- Consumes: `useReducedMotion(): boolean` from `hooks/use-reduced-motion.ts`.
- Produces: `getNeuralSceneState(input: NeuralSceneInput): NeuralSceneState`.
- Produces: `useNeuralExperience()` with `paused`, `setPaused`, `choice`, and `setChoice`.
- Produces: `NeuralChoice = "unset" | "reactive" | "thoughtful"`.

- [ ] **Step 1: Write failing state tests**

Create `tests/neural-scene-state.test.ts`:

```ts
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
```

Create `tests/neural-experience.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NeuralExperience, useNeuralExperience } from "../components/home/neural-experience";

function Probe() {
  const neural = useNeuralExperience();
  return (
    <>
      <output>{`${neural.paused}:${neural.choice}`}</output>
      <button onClick={() => neural.setPaused(true)}>Regulate</button>
      <button onClick={() => neural.setChoice("thoughtful")}>Strengthen</button>
    </>
  );
}

describe("NeuralExperience", () => {
  it("shares pause and choice state across homepage sections", () => {
    render(<NeuralExperience><Probe /></NeuralExperience>);
    expect(screen.getByText("false:unset")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Regulate" }));
    fireEvent.click(screen.getByRole("button", { name: "Strengthen" }));
    expect(screen.getByText("true:thoughtful")).toBeVisible();
  });
});
```

- [ ] **Step 2: Run the tests and verify missing module failures**

Run: `npm run test:unit -- tests/neural-scene-state.test.ts tests/neural-experience.test.tsx`  
Expected: FAIL because the state and provider modules do not exist.

- [ ] **Step 3: Implement scene mapping**

Create `lib/motion/neural-scene-state.ts`:

```ts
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
```

- [ ] **Step 4: Implement progress and provider**

Create `hooks/use-neural-progress.ts`:

```ts
"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export function useNeuralProgress() {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(0.72);
      return;
    }
    let frame = 0;
    const measure = () => {
      const total = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
      setProgress(Math.min(1, Math.max(0, scrollY / total)));
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [reducedMotion]);

  return { progress, reducedMotion };
}
```

Create `components/home/neural-experience.tsx`:

```tsx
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
```

Temporarily create `components/home/neural-field.tsx` with a typed placeholder so the provider test compiles:

```tsx
"use client";

import type { NeuralSceneState } from "../../lib/motion/neural-scene-state";

export function NeuralField({
  variant,
}: {
  scene: NeuralSceneState;
  reducedMotion: boolean;
  variant: "journey" | "accent";
}) {
  return <canvas className={`neural-field neural-field--${variant}`} aria-hidden="true" />;
}
```

- [ ] **Step 5: Run both tests and commit**

Run: `npm run test:unit -- tests/neural-scene-state.test.ts tests/neural-experience.test.tsx`  
Expected: 3 tests pass.

```bash
git add lib/motion/neural-scene-state.ts hooks/use-neural-progress.ts components/home/neural-experience.tsx components/home/neural-field.tsx tests/neural-scene-state.test.ts tests/neural-experience.test.tsx
git commit -m "feat: coordinate neural journey state"
```

---

### Task 3: Canvas Neural Renderer

**Files:**
- Modify: `components/home/neural-field.tsx`
- Test: `tests/neural-experience.test.tsx`

**Interfaces:**
- Consumes: `NeuralSceneState` and `buildNeuralNetwork`.
- Produces: `NeuralField({ scene, reducedMotion, variant })` with `variant: "journey" | "accent"`.
- Rendering state stays in refs and the animation loop; React receives no per-frame updates.

- [ ] **Step 1: Add a failing canvas lifecycle test**

Append to `tests/neural-experience.test.tsx`:

```tsx
it("renders one decorative neural field", () => {
  const { container, unmount } = render(<NeuralExperience><p>Readable content</p></NeuralExperience>);
  const canvas = container.querySelector("canvas.neural-field--journey");
  expect(canvas).toHaveAttribute("aria-hidden", "true");
  expect(requestAnimationFrame).toHaveBeenCalled();
  unmount();
  expect(cancelAnimationFrame).toHaveBeenCalled();
});
```

- [ ] **Step 2: Run the lifecycle test and verify it fails**

Run: `npm run test:unit -- tests/neural-experience.test.tsx`  
Expected: FAIL because the placeholder does not start or stop a render loop.

- [ ] **Step 3: Replace the placeholder with the canvas renderer**

Replace `components/home/neural-field.tsx` with:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { buildNeuralNetwork } from "../../lib/motion/neural-model";
import type { NeuralSceneState } from "../../lib/motion/neural-scene-state";

type NeuralFieldProps = {
  scene: NeuralSceneState;
  reducedMotion: boolean;
  variant: "journey" | "accent";
};

const colors = {
  signal: "145, 215, 255",
  pressure: "255, 118, 95",
  clarity: "174, 242, 207",
};

export function NeuralField({ scene, reducedMotion, variant }: NeuralFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  sceneRef.current = scene;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const compact = matchMedia("(max-width: 700px)").matches;
    const count = variant === "accent" ? (compact ? 13 : 22) : compact ? 34 : 68;
    const network = buildNeuralNetwork(count, variant === "accent" ? 31 : 17);
    let frame = 0;
    let visible = !document.hidden;
    const started = performance.now();

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const move = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX / innerWidth, y: event.clientY / innerHeight };
    };
    const visibility = () => {
      visible = !document.hidden;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    };

    const draw = (now: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const state = sceneRef.current;
      const time = reducedMotion ? 0 : (now - started) / 1000;
      context.clearRect(0, 0, width, height);
      context.save();

      for (const branch of network.branches) {
        const from = network.nodes[branch.from];
        const to = network.nodes[branch.to];
        const strength = 0.12 + state.pathStrength * 0.34;
        context.beginPath();
        context.moveTo(from.x * width, from.y * height);
        context.quadraticCurveTo(
          branch.controlX * width,
          branch.controlY * height,
          to.x * width,
          to.y * height,
        );
        context.lineWidth = branch.width * (0.8 + state.pathStrength);
        context.strokeStyle = `rgba(145, 215, 255, ${strength})`;
        context.stroke();

        if (!reducedMotion && visible) {
          const pulse = (branch.phase + time * branch.speed * state.pulseSpeed) % 1;
          const oneMinus = 1 - pulse;
          const x = oneMinus * oneMinus * from.x + 2 * oneMinus * pulse * branch.controlX + pulse * pulse * to.x;
          const y = oneMinus * oneMinus * from.y + 2 * oneMinus * pulse * branch.controlY + pulse * pulse * to.y;
          context.beginPath();
          context.arc(x * width, y * height, 1.3 + state.pathStrength * 2.2, 0, Math.PI * 2);
          context.fillStyle = `rgba(174, 242, 207, ${0.38 + state.pathStrength * 0.5})`;
          context.fill();
        }
      }

      const pointer = pointerRef.current;
      const closest = network.nodes.reduce((best, node) => {
        const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
        return distance < best.distance ? { node, distance } : best;
      }, { node: network.nodes[0], distance: Number.POSITIVE_INFINITY });
      if (closest.distance < 0.22) {
        context.beginPath();
        context.moveTo(closest.node.x * width, closest.node.y * height);
        context.lineTo(pointer.x * width, pointer.y * height);
        context.lineWidth = 0.8 + state.pathStrength;
        context.strokeStyle = `rgba(174, 242, 207, ${0.1 + state.pathStrength * 0.34})`;
        context.stroke();
      }

      for (const node of network.nodes) {
        const jitter = reducedMotion ? 0 : Math.sin(time * 0.7 + node.phase) * 9 * state.jitter;
        const pointerPull = (pointerRef.current.x - 0.5) * 16 * node.depth;
        const x = node.x * width + jitter + pointerPull;
        const y = node.y * height + Math.cos(time * 0.6 + node.phase) * 7 * state.jitter;
        const hue = node.hue === "pressure" && state.pressure < 0.25 ? "clarity" : node.hue;
        context.beginPath();
        context.arc(x, y, node.radius * node.depth, 0, Math.PI * 2);
        context.fillStyle = `rgba(${colors[hue]}, ${0.28 + node.depth * 0.45})`;
        context.shadowBlur = 15 + node.depth * 18;
        context.shadowColor = `rgba(${colors[hue]}, 0.55)`;
        context.fill();
      }

      context.restore();
      if (visible) frame = requestAnimationFrame(draw);
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    if (visible) frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [reducedMotion, variant]);

  return <canvas ref={canvasRef} className={`neural-field neural-field--${variant}`} aria-hidden="true" />;
}
```

- [ ] **Step 4: Run model and renderer tests**

Run: `npm run test:unit -- tests/neural-model.test.ts tests/neural-scene-state.test.ts tests/neural-experience.test.tsx`  
Expected: 5 tests pass.

- [ ] **Step 5: Commit the renderer**

```bash
git add components/home/neural-field.tsx tests/neural-experience.test.tsx
git commit -m "feat: render interactive neural field"
```

---

### Task 4: Homepage Neural Shell, Hero, and Pause

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/home/attention-hero.tsx`
- Modify: `components/home/living-signal-story.tsx`
- Modify: `components/home/pause-experience.tsx`
- Modify: `app/globals.css`
- Modify: `tests/home-hero.test.tsx`
- Modify: `tests/pause-experience.test.tsx`

**Interfaces:**
- Consumes: `NeuralExperience` and `useNeuralExperience()`.
- `PauseExperience` continues accepting optional `onPauseChange`, while `LivingSignalStory` writes the same value to global neural state.
- The hero retains the current H1 and both stable links.

- [ ] **Step 1: Write failing neural-shell assertions**

Append to `tests/home-hero.test.tsx`:

```tsx
expect(document.querySelector(".neural-experience")).toBeInTheDocument();
expect(document.querySelector("canvas.neural-field--journey")).toBeInTheDocument();
expect(screen.getByText("Inside the network")).toBeVisible();
```

In `tests/pause-experience.test.tsx`, render the story through the provider and assert its dataset:

```tsx
import { NeuralExperience } from "../components/home/neural-experience";
import { LivingSignalStory } from "../components/home/living-signal-story";

const { container } = render(
  <NeuralExperience>
    <LivingSignalStory />
  </NeuralExperience>,
);
fireEvent.click(screen.getByRole("button", { name: "Pause the feed" }));
expect(container.querySelector(".neural-experience")).toHaveAttribute("data-paused", "true");
```

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm run test:unit -- tests/home-hero.test.tsx tests/pause-experience.test.tsx`  
Expected: FAIL because the homepage is not wrapped and pause is not connected globally.

- [ ] **Step 3: Integrate the provider and pause state**

Update `app/page.tsx` so its return value is:

```tsx
<main id="main-content">
  <NeuralExperience>
    <AttentionHero />
    <LivingSignalStory />
    <LessonScenario />
    <CurriculumConstellation />
    <FirstYearGoals />
    <AudiencePathways />
  </NeuralExperience>
</main>
```

Import `NeuralExperience` from `../components/home/neural-experience`.

In `LivingSignalStory`, remove `SignalField`, remove the local `manuallyPaused` state, and use:

```tsx
const neural = useNeuralExperience();
const inPauseScene = scene.id === "pause" || scene.reducedMotion;
const paused = neural.paused || inPauseScene;
```

Change the pause control render to:

```tsx
<PauseExperience onPauseChange={neural.setPaused} />
```

Keep `PauseExperience` independently testable: its existing local button state calls `onPauseChange`, and `LivingSignalStory` passes `neural.setPaused` as that callback.

- [ ] **Step 4: Update the hero and neural surface CSS**

Remove `<SignalField />` and the two `.hero-orbit` elements from `AttentionHero`. Add this immediately before the eyebrow:

```tsx
<span className="neural-entry" aria-hidden="true">
  <i /> Inside the network
</span>
```

Append these foundation styles to `app/globals.css`, then replace opaque section backgrounds with transparent or translucent equivalents under these selectors:

```css
.neural-experience {
  position: relative;
  isolation: isolate;
  background: #05050f;
}

.neural-experience__content {
  position: relative;
  z-index: 1;
}

.neural-field {
  pointer-events: none;
}

.neural-field--journey {
  position: fixed;
  z-index: 0;
  inset: 0;
  width: 100vw;
  height: 100svh;
  opacity: 0.88;
}

.attention-hero,
.living-story__sticky,
.curriculum-constellation,
.first-year {
  background-color: transparent;
}

.attention-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 72% 35%, rgba(94, 89, 255, 0.19), transparent 33%),
    linear-gradient(180deg, rgba(5, 5, 15, 0.2), rgba(5, 5, 15, 0.76));
  pointer-events: none;
}

.neural-entry {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  color: rgba(174, 242, 207, 0.72);
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.neural-entry i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 18px var(--mint);
}

.pause-experience,
.scenario-card,
.lesson-choices,
.constellation-node,
.first-year__targets article,
.pathway-card {
  backdrop-filter: blur(18px) saturate(120%);
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.12), 0 32px 90px rgba(0, 0, 0, 0.24);
}

@media (prefers-reduced-motion: reduce) {
  .neural-field--journey {
    opacity: 0.58;
  }
}
```

- [ ] **Step 5: Run the focused tests and commit**

Run: `npm run test:unit -- tests/home-hero.test.tsx tests/pause-experience.test.tsx tests/home-journey.test.tsx`  
Expected: all focused tests pass.

```bash
git add app/page.tsx app/globals.css components/home/attention-hero.tsx components/home/living-signal-story.tsx components/home/pause-experience.tsx tests/home-hero.test.tsx tests/pause-experience.test.tsx
git commit -m "feat: enter the neural journey"
```

---

### Task 5: Synaptic Lesson and Curriculum Pathways

**Files:**
- Modify: `components/home/lesson-scenario.tsx`
- Modify: `components/home/curriculum-constellation.tsx`
- Modify: `app/globals.css`
- Modify: `tests/home-learning.test.tsx`

**Interfaces:**
- Consumes: `useNeuralExperience().setChoice`.
- Maps lesson choice ID `amplify` to `reactive` and `pause` to `thoughtful`.
- Curriculum grade tabs retain their current accessible tab behavior.

- [ ] **Step 1: Add failing shared-choice assertions**

Wrap `LessonScenario` in `NeuralExperience` in the first `tests/home-learning.test.tsx` test. After selecting each choice, assert:

```tsx
expect(container.querySelector(".neural-experience")).toHaveAttribute("data-choice", "thoughtful");
fireEvent.click(screen.getByRole("button", { name: "Repost it before it disappears" }));
expect(container.querySelector(".neural-experience")).toHaveAttribute("data-choice", "reactive");
```

Add this curriculum assertion:

```tsx
expect(screen.getAllByRole("article").slice(0, 4).every((article) => article.hasAttribute("data-pathway"))).toBe(true);
```

- [ ] **Step 2: Run the learning tests and verify failure**

Run: `npm run test:unit -- tests/home-learning.test.tsx`  
Expected: FAIL because lesson choice does not update neural state and curriculum cards lack pathway metadata.

- [ ] **Step 3: Connect lesson choices**

In `LessonScenario`, import and call `useNeuralExperience()`:

```tsx
const neural = useNeuralExperience();
const choose = (choiceId: string) => {
  setChoiceId(choiceId);
  neural.setChoice(choiceId === "pause" ? "thoughtful" : "reactive");
};
```

Replace each button handler with `onClick={() => choose(choice.id)}`. Add the decorative fork after `scenario-card__top`:

```tsx
<div className="synaptic-fork" aria-hidden="true">
  <i />
  <span />
  <span />
</div>
```

- [ ] **Step 4: Mark and style curriculum pathways**

Add these attributes to each `constellation-node` article:

```tsx
data-pathway={capability.id}
data-active-grade={gradeBand}
```

Append:

```css
.synaptic-fork {
  height: 120px;
  position: relative;
  margin: 28px 0;
}

.synaptic-fork::before,
.synaptic-fork::after,
.synaptic-fork span {
  content: "";
  position: absolute;
  height: 1px;
  background: linear-gradient(90deg, rgba(145, 215, 255, 0.15), rgba(145, 215, 255, 0.9));
  transform-origin: left;
}

.synaptic-fork::before {
  width: 48%;
  left: 4%;
  top: 50%;
}

.synaptic-fork span:nth-of-type(1) {
  width: 42%;
  left: 50%;
  top: 50%;
  rotate: -20deg;
}

.synaptic-fork span:nth-of-type(2) {
  width: 42%;
  left: 50%;
  top: 50%;
  rotate: 20deg;
}

.synaptic-fork i {
  position: absolute;
  width: 13px;
  height: 13px;
  left: calc(50% - 6px);
  top: calc(50% - 6px);
  border-radius: 50%;
  background: var(--coral);
  box-shadow: 0 0 25px var(--coral);
}

.neural-experience[data-choice="thoughtful"] .synaptic-fork i {
  background: var(--mint);
  box-shadow: 0 0 30px var(--mint);
}

.neural-experience[data-choice="reactive"] .synaptic-fork span {
  animation: neural-scatter 0.8s infinite alternate ease-in-out;
}

.constellation-node::before {
  content: "";
  position: absolute;
  inset: 20px;
  border-radius: inherit;
  border: 1px solid rgba(145, 215, 255, 0.08);
  pointer-events: none;
}

@keyframes neural-scatter {
  to { opacity: 0.28; transform: scaleX(0.72); }
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npm run test:unit -- tests/home-learning.test.tsx tests/neural-experience.test.tsx`  
Expected: all tests pass.

```bash
git add components/home/lesson-scenario.tsx components/home/curriculum-constellation.tsx app/globals.css tests/home-learning.test.tsx
git commit -m "feat: turn choices into neural pathways"
```

---

### Task 6: Coherent Goals, Audience Branches, and Supporting Pages

**Files:**
- Create: `components/neural-page-accent.tsx`
- Create: `tests/neural-page-accent.test.tsx`
- Modify: `components/page-hero.tsx`
- Modify: `components/home/first-year-goals.tsx`
- Modify: `components/home/audience-pathways.tsx`
- Modify: `app/globals.css`
- Modify: `tests/home-pathways.test.tsx`

**Interfaces:**
- Consumes: `NeuralField` and `getNeuralSceneState`.
- Produces: `NeuralPageAccent()` with a static high-clarity accent state.
- Supporting-page headings and copy remain unchanged.

- [ ] **Step 1: Write failing accent and pathway tests**

Create `tests/neural-page-accent.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHero } from "../components/page-hero";

describe("PageHero neural accent", () => {
  it("renders a quiet decorative neural field", () => {
    const { container } = render(
      <PageHero eyebrow="Curriculum" title="A curriculum for life online." body="Body" />,
    );
    expect(container.querySelector("canvas.neural-field--accent")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
```

Append to `tests/home-pathways.test.tsx`:

```tsx
expect(document.querySelectorAll(".neural-hub")).toHaveLength(2);
expect(document.querySelectorAll(".pathway-card[data-branch]")).toHaveLength(3);
```

- [ ] **Step 2: Run tests and verify failures**

Run: `npm run test:unit -- tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx`  
Expected: FAIL because the accent, hub, and branch markers do not exist.

- [ ] **Step 3: Create and mount the quiet accent**

Create `components/neural-page-accent.tsx`:

```tsx
"use client";

import { getNeuralSceneState } from "../lib/motion/neural-scene-state";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import { NeuralField } from "./home/neural-field";

export function NeuralPageAccent() {
  const reducedMotion = useReducedMotion();
  const scene = getNeuralSceneState({ progress: 0.82, paused: true, choice: "thoughtful" });
  return <NeuralField scene={scene} reducedMotion={reducedMotion} variant="accent" />;
}
```

Replace `.page-hero__signal` in `components/page-hero.tsx` with:

```tsx
<NeuralPageAccent />
```

Import `NeuralPageAccent` from `./neural-page-accent`.

- [ ] **Step 4: Mark hubs and branches and add visual styles**

Add `className="neural-hub"` to each first-year target article. Add `data-branch={pathway.audience}` to each `.pathway-card` article.

Append:

```css
.page-hero .neural-field--accent {
  position: absolute;
  inset: 0 0 0 auto;
  width: min(58vw, 820px);
  height: 100%;
  opacity: 0.62;
  mask-image: linear-gradient(90deg, transparent, black 35%);
}

.neural-hub::before {
  content: "";
  position: absolute;
  width: 72%;
  aspect-ratio: 1;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  border: 1px solid rgba(174, 242, 207, 0.12);
  border-radius: 50%;
  box-shadow: 0 0 0 38px rgba(174, 242, 207, 0.025),
    0 0 70px rgba(174, 242, 207, 0.08);
  pointer-events: none;
}

.pathway-card[data-branch]::before {
  content: "";
  position: absolute;
  width: 1px;
  height: 90px;
  left: 50%;
  top: -90px;
  background: linear-gradient(transparent, rgba(145, 215, 255, 0.48));
}

.pathway-card[data-branch="Funders + partners"]::before {
  background: linear-gradient(transparent, rgba(140, 108, 255, 0.55));
}

.pathway-card[data-branch="Educators + specialists"]::before {
  background: linear-gradient(transparent, rgba(174, 242, 207, 0.58));
}

@media (max-width: 680px) {
  .page-hero .neural-field--accent {
    width: 100%;
    opacity: 0.42;
  }

  .pathway-card[data-branch]::before {
    display: none;
  }
}
```

- [ ] **Step 5: Run route and component tests, then commit**

Run: `npm run test:unit -- tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx tests/public-routes.test.tsx`  
Expected: all tests pass.

```bash
git add components/neural-page-accent.tsx components/page-hero.tsx components/home/first-year-goals.tsx components/home/audience-pathways.tsx app/globals.css tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx
git commit -m "feat: extend neural world across the site"
```

---

### Task 7: Remove Superseded Particles and Verify the Complete Journey

**Files:**
- Delete: `components/home/signal-field.tsx`
- Delete: `lib/motion/signal-model.ts`
- Delete: `tests/signal-model.test.ts`
- Modify: `app/globals.css`
- Modify: `tests/home-journey.test.tsx`
- Modify: `tests/rendered-html.test.mjs`

**Interfaces:**
- The site must compile without `SignalField` or `buildSignals` references.
- All eight public routes must return HTTP 200.
- Server-rendered HTML must omit unsupported medical claims.

- [ ] **Step 1: Add final regression assertions**

Append to `tests/home-journey.test.tsx`:

```tsx
expect(document.querySelectorAll("canvas.neural-field--journey")).toHaveLength(1);
expect(document.querySelector(".signal-field")).not.toBeInTheDocument();
expect(document.body.textContent).not.toMatch(/repair neurons|fix the frontal cortex/i);
```

In the homepage server-render test in `tests/rendered-html.test.mjs`, add:

```js
assert.match(html, /neural-experience/);
assert.doesNotMatch(html, /repair neurons|fix the frontal cortex|treats? a neurological/i);
```

Inside the public-route loop add:

```js
assert.doesNotMatch(html, /repair neurons|fix the frontal cortex|treats? a neurological/i);
```

- [ ] **Step 2: Remove the old files and verify no references remain**

Delete the three superseded files with `apply_patch`. Remove the `.signal-field` rule from `app/globals.css`, including its absolute inset, width, height, and pointer-event declarations. Then run:

```bash
rg -n "SignalField|buildSignals|signal-model|signal-field" app components hooks lib tests
```

Expected: no matches.

- [ ] **Step 3: Run all unit, lint, and production checks**

Run:

```bash
npm run test:unit
npm run lint
npm test
```

Expected:

- all Vitest files pass;
- ESLint exits with code 0;
- vinext build completes;
- 8 server-render route tests pass.

- [ ] **Step 4: Verify the live local routes and runtime log**

With the existing dev server at `http://localhost:3000`, run:

```bash
for route in / /curriculum /schools /partners /impact /about /faq /contact; do
  http_code=$(curl -sS -o /tmp/neural-route.html -w '%{http_code}' "http://localhost:3000$route")
  printf '%-14s %s\n' "$route" "$http_code"
done
```

Expected: every route prints `200`. Read the dev-server output and require no new client or server runtime errors.

- [ ] **Step 5: Commit the validated redesign**

```bash
git add app components hooks lib tests
git commit -m "test: verify neural journey redesign"
git status --short
```

Expected: clean worktree.

- [ ] **Step 6: Save and privately deploy the validated version**

Follow `sites:sites-hosting` exactly:

1. Reuse the `project_id` from `.openai/hosting.json`.
2. Push the validated branch-head commit with a short-lived per-command authorization header.
3. Package the exact build with the Sites `package-site.sh` helper.
4. Save one site version with the pushed commit SHA and archive.
5. Deploy with `deploy_private_site_version`.
6. Poll `get_deployment_status` until `succeeded` or `failed`.
7. On success, open the returned URL in Codex if `open_in_codex` is available and report the private URL.

Expected: private deployment succeeds and returns the updated production URL.
