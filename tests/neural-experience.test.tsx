import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeuralExperience, useNeuralExperience } from "../components/home/neural-experience";
import { NeuralField } from "../components/home/neural-field";
import { buildNeuralNetwork } from "../lib/motion/neural-model";
import type { NeuralSceneState } from "../lib/motion/neural-scene-state";

const scene: NeuralSceneState = {
  clarity: 0.6,
  jitter: 0.4,
  pressure: 0.3,
  pathStrength: 0.7,
  scatter: 0.2,
  pulseSpeed: 0.8,
};

type DrawSnapshot = {
  curves: unknown[][];
  pulses: unknown[][];
  lineWidths: number[];
};

function drawScene(nextScene: NeuralSceneState): DrawSnapshot {
  const { container, unmount } = render(
    <NeuralField scene={nextScene} reducedMotion={false} variant="journey" />,
  );
  const context = container.querySelector("canvas")?.getContext("2d");
  if (!context) throw new Error("Expected a canvas context");
  const originalLineWidth = Object.getOwnPropertyDescriptor(context, "lineWidth");
  const lineWidths: number[] = [];
  let lineWidth = context.lineWidth;
  Object.defineProperty(context, "lineWidth", {
    configurable: true,
    get: () => lineWidth,
    set: (value: number) => {
      lineWidth = value;
      lineWidths.push(value);
    },
  });

  const draw = vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0];
  draw?.(1_500);
  const snapshot = {
    curves: vi.mocked(context.quadraticCurveTo).mock.calls.map((call) => [...call]),
    pulses: vi.mocked(context.arc).mock.calls.slice(0, 8).map((call) => [...call]),
    lineWidths: [...lineWidths],
  };

  unmount();
  if (originalLineWidth) {
    Object.defineProperty(context, "lineWidth", originalLineWidth);
  }
  vi.mocked(context.quadraticCurveTo).mockClear();
  vi.mocked(context.arc).mockClear();
  vi.mocked(context.moveTo).mockClear();
  vi.mocked(context.lineTo).mockClear();
  vi.mocked(context.stroke).mockClear();
  vi.mocked(context.fill).mockClear();
  return snapshot;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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

  it("renders one decorative neural field", () => {
    const { container, unmount } = render(<NeuralExperience><p>Readable content</p></NeuralExperience>);
    const canvas = container.querySelector("canvas.neural-field--journey");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(requestAnimationFrame).toHaveBeenCalled();
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  it("caps the canvas backing resolution at two device pixels per CSS pixel", () => {
    const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(320);
    const height = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(180);
    vi.stubGlobal("devicePixelRatio", 3);

    const { container } = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const canvas = container.querySelector("canvas");

    expect(canvas).toHaveAttribute("width", "640");
    expect(canvas).toHaveAttribute("height", "360");

    width.mockRestore();
    height.mockRestore();
    vi.unstubAllGlobals();
  });

  it("renders fewer journey nodes below 700px", () => {
    const desktop = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const desktopContext = desktop.container.querySelector("canvas")?.getContext("2d");
    const desktopNodeCount = vi.mocked(desktopContext!.arc).mock.calls.length;
    desktop.unmount();
    vi.mocked(desktopContext!.arc).mockClear();

    vi.mocked(matchMedia).mockImplementationOnce((query: string) => ({
      matches: query === "(max-width: 700px)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const compact = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const compactContext = compact.container.querySelector("canvas")?.getContext("2d");
    const compactNodeCount = vi.mocked(compactContext!.arc).mock.calls.length;

    expect(compactNodeCount).toBeLessThan(desktopNodeCount);
  });

  it("updates journey node density when the viewport crosses 700px", () => {
    let compact = false;
    vi.mocked(matchMedia).mockImplementationOnce((query: string) => ({
      get matches() {
        return compact;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    const { container } = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const context = container.querySelector("canvas")?.getContext("2d");
    expect(context?.arc).toHaveBeenCalledTimes(68);
    vi.mocked(context!.arc).mockClear();

    compact = true;
    fireEvent.resize(window);

    expect(context?.arc).toHaveBeenCalledTimes(34);
  });

  it("draws a static frame when reduced motion is enabled", () => {
    const { container } = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const context = container.querySelector("canvas")?.getContext("2d");

    expect(context?.clearRect).toHaveBeenCalledTimes(1);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("redraws the static frame when the scene changes", () => {
    const { container, rerender } = render(
      <NeuralField scene={scene} reducedMotion variant="journey" />,
    );
    const context = container.querySelector("canvas")?.getContext("2d");

    rerender(
      <NeuralField
        scene={{ ...scene, pathStrength: 1, pressure: 0 }}
        reducedMotion
        variant="journey"
      />,
    );

    expect(context?.clearRect).toHaveBeenCalledTimes(2);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("scatters reactive branch geometry and pulse routes relative to a thoughtful scene", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(240);
    const thoughtful = drawScene({ ...scene, pathStrength: 1, scatter: 0 });
    const reactive = drawScene({ ...scene, pathStrength: 1, scatter: 1 });

    expect(reactive.curves).not.toEqual(thoughtful.curves);
    expect(reactive.pulses).not.toEqual(thoughtful.pulses);
  });

  it("strengthens a primary thoughtful pathway while quieting non-primary branches", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    const thoughtful = drawScene({ ...scene, pathStrength: 1, scatter: 0 });
    const reactive = drawScene({ ...scene, pathStrength: 1, scatter: 1 });

    expect(
      thoughtful.lineWidths.some(
        (width, index) => width > reactive.lineWidths[index] * 1.3,
      ),
    ).toBe(true);
    expect(
      thoughtful.lineWidths.some(
        (width, index) => width < reactive.lineWidths[index] * 0.8,
      ),
    ).toBe(true);
  });

  it("normalizes pointer coordinates to the canvas bounds", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { container } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="accent" />,
    );
    const canvas = container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 50,
      left: 100,
      top: 50,
      right: 300,
      bottom: 150,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    const target = buildNeuralNetwork(22, 31).nodes[0];
    const pointer = {
      x: target.x > 0.5 ? target.x - 0.05 : target.x + 0.05,
      y: target.y > 0.5 ? target.y - 0.05 : target.y + 0.05,
    };

    fireEvent.pointerMove(canvas, {
      clientX: 100 + pointer.x * 200,
      clientY: 50 + pointer.y * 100,
    });
    const draw = vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0];
    draw!(performance.now());
    const context = canvas.getContext("2d");

    expect(context?.lineTo).toHaveBeenLastCalledWith(pointer.x * 200, pointer.y * 100);
  });

  it("expires pointer connections after inactivity", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { container } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="accent" />,
    );
    const canvas = container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 100,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    const target = buildNeuralNetwork(22, 31).nodes[0];

    fireEvent.pointerMove(canvas, {
      clientX: target.x * 200,
      clientY: target.y * 100,
    });
    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_000);
    const context = canvas.getContext("2d");
    expect(context?.lineTo).toHaveBeenCalled();
    vi.mocked(context!.lineTo).mockClear();

    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](10_000);

    expect(context?.lineTo).not.toHaveBeenCalled();
  });

  it("fades pointer connections as activity ages", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { container } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="accent" />,
    );
    const canvas = container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 100,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    const target = buildNeuralNetwork(22, 31).nodes[0];
    fireEvent.pointerMove(canvas, {
      clientX: target.x * 200,
      clientY: target.y * 100,
    });

    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_000);
    const context = canvas.getContext("2d")!;
    const activeAlpha = Number(String(context.strokeStyle).match(/([\d.]+)\)$/)?.[1]);
    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_500);
    const fadingAlpha = Number(String(context.strokeStyle).match(/([\d.]+)\)$/)?.[1]);

    expect(fadingAlpha).toBeLessThan(activeAlpha);
  });

  it("clears pointer connections on pointer leave", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { container } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="accent" />,
    );
    const canvas = container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 100,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    const target = buildNeuralNetwork(22, 31).nodes[0];

    fireEvent.pointerMove(canvas, {
      clientX: target.x * 200,
      clientY: target.y * 100,
    });
    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_000);
    const context = canvas.getContext("2d");
    expect(context?.lineTo).toHaveBeenCalled();
    vi.mocked(context!.lineTo).mockClear();

    fireEvent.pointerLeave(window);
    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_001);

    expect(context?.lineTo).not.toHaveBeenCalled();
  });

  it("ignores pointer connections in reduced-motion mode", () => {
    vi.spyOn(performance, "now").mockReturnValue(1_000);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    const { container, rerender } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="accent" />,
    );
    const canvas = container.querySelector("canvas")!;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 200,
      bottom: 100,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    const target = buildNeuralNetwork(22, 31).nodes[0];
    fireEvent.pointerMove(canvas, {
      clientX: target.x * 200,
      clientY: target.y * 100,
    });
    vi.mocked(requestAnimationFrame).mock.calls.at(-1)?.[0](1_000);
    const context = canvas.getContext("2d")!;
    expect(context.lineTo).toHaveBeenCalled();
    vi.mocked(context.lineTo).mockClear();
    vi.mocked(context.arc).mockClear();

    rerender(<NeuralField scene={scene} reducedMotion variant="accent" />);

    expect(context.lineTo).not.toHaveBeenCalled();
    const staticNodeX = vi.mocked(context.arc).mock.calls[0][0];
    expect(staticNodeX).toBeCloseTo(target.x * 200);
    vi.mocked(context.lineTo).mockClear();
    vi.mocked(context.arc).mockClear();

    fireEvent.pointerMove(canvas, {
      clientX: target.x * 200,
      clientY: target.y * 100,
    });
    rerender(
      <NeuralField
        scene={{ ...scene, pathStrength: 1 }}
        reducedMotion
        variant="accent"
      />,
    );

    expect(context.lineTo).not.toHaveBeenCalled();
    expect(vi.mocked(context.arc).mock.calls[0][0]).toBeCloseTo(staticNodeX);
  });

  it("suspends animation frames while the document is hidden", () => {
    let hidden = true;
    const hiddenState = vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const { unmount } = render(
      <NeuralField scene={scene} reducedMotion={false} variant="journey" />,
    );

    expect(requestAnimationFrame).not.toHaveBeenCalled();
    hidden = false;
    fireEvent(document, new Event("visibilitychange"));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    hidden = true;
    fireEvent(document, new Event("visibilitychange"));
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);

    unmount();
    hiddenState.mockRestore();
  });
});
