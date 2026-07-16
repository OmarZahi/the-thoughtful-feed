import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DraggableSignal } from "../components/home/draggable-signal";

describe("DraggableSignal", () => {
  it("supports bounded arrow-key movement and reset keys", () => {
    render(<DraggableSignal />);
    const signal = screen.getByRole("button", { name: "Move the signal to make space" });

    signal.focus();
    fireEvent.keyDown(signal, { key: "ArrowRight" });
    fireEvent.keyDown(signal, { key: "ArrowDown" });
    expect(signal).toHaveStyle({ transform: "translate3d(12px, 12px, 0)" });

    for (let index = 0; index < 20; index += 1) {
      fireEvent.keyDown(signal, { key: "ArrowLeft" });
      fireEvent.keyDown(signal, { key: "ArrowUp" });
    }
    expect(signal).toHaveStyle({ transform: "translate3d(-90px, -70px, 0)" });

    fireEvent.keyDown(signal, { key: "Home" });
    expect(signal).toHaveStyle({ transform: "translate3d(0px, 0px, 0)" });
    fireEvent.keyDown(signal, { key: "ArrowRight" });
    fireEvent.keyDown(signal, { key: "Enter" });
    expect(signal).toHaveStyle({ transform: "translate3d(0px, 0px, 0)" });
    fireEvent.keyDown(signal, { key: "ArrowDown" });
    fireEvent.keyDown(signal, { key: " " });
    expect(signal).toHaveStyle({ transform: "translate3d(0px, 0px, 0)" });
  });

  it("cleans up drag state and pointer capture when pointer input is cancelled", () => {
    render(<DraggableSignal />);
    const signal = screen.getByRole("button", { name: "Move the signal to make space" });
    const setPointerCapture = vi.fn();
    const releasePointerCapture = vi.fn();
    Object.defineProperties(signal, {
      setPointerCapture: { configurable: true, value: setPointerCapture },
      hasPointerCapture: { configurable: true, value: vi.fn(() => true) },
      releasePointerCapture: { configurable: true, value: releasePointerCapture },
    });

    fireEvent.pointerDown(signal, { pointerId: 7 });
    fireEvent.keyDown(signal, { key: "ArrowRight" });
    expect(signal).toHaveAttribute("data-dragging", "true");
    expect(setPointerCapture).toHaveBeenCalled();

    fireEvent.pointerCancel(signal, { pointerId: 7 });

    expect(signal).toHaveAttribute("data-dragging", "false");
    expect(signal).toHaveStyle({ transform: "translate3d(0px, 0px, 0)" });
    expect(releasePointerCapture).toHaveBeenCalled();
  });
});
