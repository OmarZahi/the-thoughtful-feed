import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeuralExperience, useNeuralExperience } from "../components/home/neural-experience";
import { NeuralField } from "../components/home/neural-field";
import type { NeuralSceneState } from "../lib/motion/neural-scene-state";

const scene: NeuralSceneState = {
  clarity: 0.6,
  jitter: 0.4,
  pressure: 0.3,
  pathStrength: 0.7,
  scatter: 0.2,
  pulseSpeed: 0.8,
};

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
