"use client";

import { useEffect, useRef } from "react";
import { buildSignals } from "../../lib/motion/signal-model";

type SignalFieldProps = {
  intensity?: number;
  paused?: boolean;
};

export function SignalField({ intensity = 1, paused = false }: SignalFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const isCompact = matchMedia("(max-width: 700px)").matches;
    const signals = buildSignals(isCompact ? 28 : 54, 17);
    let frame = 0;
    const started = performance.now();

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const move = (event: PointerEvent) => {
      pointer.current = {
        x: event.clientX / innerWidth,
        y: event.clientY / innerHeight,
      };
    };

    const draw = (now: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const time = (now - started) / 1000;
      context.clearRect(0, 0, width, height);

      for (const signal of signals) {
        const motion = paused ? 0 : time * signal.speed * intensity;
        const px =
          (signal.x +
            Math.sin(motion + signal.phase) * 0.035 +
            (pointer.current.x - 0.5) * 0.025 * signal.depth) *
          width;
        const py =
          (signal.y +
            Math.cos(motion * 0.8 + signal.phase) * 0.04 +
            (pointer.current.y - 0.5) * 0.025 * signal.depth) *
          height;
        const radius = signal.radius * signal.depth;

        context.beginPath();
        context.arc(px, py, radius, 0, Math.PI * 2);
        context.shadowBlur = 18 * signal.depth;
        context.shadowColor = `hsla(${signal.hue}, 90%, 70%, .7)`;
        context.fillStyle = `hsla(${signal.hue}, 90%, 70%, ${0.25 + signal.depth * 0.42})`;
        context.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
    };
  }, [intensity, paused]);

  return <canvas ref={canvasRef} className="signal-field" aria-hidden="true" />;
}
