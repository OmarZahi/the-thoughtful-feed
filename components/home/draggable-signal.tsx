"use client";

import { useState } from "react";

const keyboardStep = 12;
const bounds = { x: 90, y: 70 };

function clamp(value: number, limit: number) {
  return Math.max(-limit, Math.min(limit, value));
}

export function DraggableSignal() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const reset = () => setPosition({ x: 0, y: 0 });
  const moveBy = (x: number, y: number) => {
    setPosition((current) => ({
      x: clamp(current.x + x, bounds.x),
      y: clamp(current.y + y, bounds.y),
    }));
  };

  return (
    <button
      className="draggable-signal"
      type="button"
      aria-label="Move the signal to make space"
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home Enter Space"
      data-dragging={dragging}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      onClick={reset}
      onKeyDown={(event) => {
        const moves: Record<string, [number, number]> = {
          ArrowUp: [0, -keyboardStep],
          ArrowDown: [0, keyboardStep],
          ArrowLeft: [-keyboardStep, 0],
          ArrowRight: [keyboardStep, 0],
        };
        const movement = moves[event.key];
        if (movement) {
          event.preventDefault();
          moveBy(...movement);
          return;
        }
        if (event.key === "Home" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          reset();
        }
      }}
      onPointerDown={(event) => {
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!dragging) return;
        setPosition((current) => ({
          x: clamp(current.x + event.movementX, bounds.x),
          y: clamp(current.y + event.movementY, bounds.y),
        }));
      }}
      onPointerUp={(event) => {
        setDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        reset();
      }}
      onPointerCancel={(event) => {
        setDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        reset();
      }}
    >
      <span />
    </button>
  );
}
