"use client";

import { useState } from "react";

export function DraggableSignal() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  return (
    <button
      className="draggable-signal"
      type="button"
      aria-label="Move the signal to make space"
      data-dragging={dragging}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      onPointerDown={(event) => {
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!dragging) return;
        setPosition((current) => ({
          x: Math.max(-90, Math.min(90, current.x + event.movementX)),
          y: Math.max(-70, Math.min(70, current.y + event.movementY)),
        }));
      }}
      onPointerUp={(event) => {
        setDragging(false);
        event.currentTarget.releasePointerCapture(event.pointerId);
        setPosition({ x: 0, y: 0 });
      }}
    >
      <span />
    </button>
  );
}
