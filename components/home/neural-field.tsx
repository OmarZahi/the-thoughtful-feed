"use client";

import { useEffect, useRef } from "react";
import { buildNeuralNetwork, getPrimaryPath } from "../../lib/motion/neural-model";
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
const pointerConnectionLifetimeMs = 1_000;

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function NeuralField({ scene, reducedMotion, variant }: NeuralFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);
  const pointerRef = useRef({ x: 0.5, y: 0.5, lastActiveAt: null as number | null });
  const staticDrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    sceneRef.current = scene;
    if (reducedMotion) staticDrawRef.current?.();
  }, [reducedMotion, scene]);

  useEffect(() => {
    const currentCanvas = canvasRef.current;
    if (!currentCanvas) return;
    const canvas: HTMLCanvasElement = currentCanvas;
    const currentContext = canvas.getContext("2d");
    if (!currentContext) return;
    const context: CanvasRenderingContext2D = currentContext;
    if (reducedMotion) {
      pointerRef.current = { x: 0.5, y: 0.5, lastActiveAt: null };
    }

    const densityQuery = matchMedia("(max-width: 700px)");
    let compact = densityQuery.matches;
    const buildNetwork = () => {
      const count = variant === "accent" ? (compact ? 13 : 22) : compact ? 34 : 68;
      return buildNeuralNetwork(count, variant === "accent" ? 31 : 17);
    };
    let network = buildNetwork();
    let primaryPath = getPrimaryPath(network);
    let frame: number | null = null;
    let visible = !document.hidden;
    const started = performance.now();

    function schedule() {
      if (!reducedMotion && visible && frame === null) {
        frame = requestAnimationFrame(draw);
      }
    }

    function draw(now: number) {
      frame = null;
      if (!reducedMotion && !visible) return;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const state = sceneRef.current;
      const time = reducedMotion ? 0 : (now - started) / 1000;
      context.clearRect(0, 0, width, height);
      context.save();

      for (const branch of network.branches) {
        const from = network.nodes[branch.from];
        const to = network.nodes[branch.to];
        const isPrimary = primaryPath.has(branch.id);
        const primaryEmphasis = state.pathStrength * (1 - state.scatter);
        const roleScale = isPrimary
          ? 1 + primaryEmphasis * 0.9
          : 1 - primaryEmphasis * 0.35;
        const strength = isPrimary
          ? 0.12 + state.pathStrength * 0.34 + primaryEmphasis * 0.28
          : (0.12 + state.pathStrength * 0.22) * (1 - primaryEmphasis * 0.62);
        const scatterWave = state.scatter *
          (reducedMotion
            ? Math.sin(branch.phase * Math.PI * 2)
            : Math.sin(time * (1.4 + branch.speed * 3) + branch.phase * Math.PI * 2));
        const controlX = clamp(
          branch.controlX + scatterWave * 0.075 * (branch.id % 2 === 0 ? 1 : -1),
        );
        const controlY = clamp(
          branch.controlY + scatterWave * 0.06 * (branch.id % 3 === 0 ? -1 : 1),
        );
        context.beginPath();
        context.moveTo(from.x * width, from.y * height);
        context.quadraticCurveTo(
          controlX * width,
          controlY * height,
          to.x * width,
          to.y * height,
        );
        context.lineWidth = branch.width * (0.8 + state.pathStrength) * roleScale;
        const branchColor = state.scatter > 0.55
          ? colors.pressure
          : isPrimary
            ? colors.clarity
            : colors.signal;
        context.strokeStyle = `rgba(${branchColor}, ${strength})`;
        context.stroke();

        if (!reducedMotion && visible) {
          const scatteredSpeed = 1 + state.scatter * ((branch.id % 5) - 2) * 0.16;
          const pulse =
            (branch.phase + time * branch.speed * state.pulseSpeed * scatteredSpeed) % 1;
          const oneMinus = 1 - pulse;
          const scatterX =
            state.scatter * Math.sin(time * 3.2 + branch.phase * 11) * 0.018;
          const scatterY =
            state.scatter * Math.cos(time * 2.7 + branch.phase * 13) * 0.018;
          const x =
            oneMinus * oneMinus * from.x +
            2 * oneMinus * pulse * controlX +
            pulse * pulse * to.x +
            scatterX;
          const y =
            oneMinus * oneMinus * from.y +
            2 * oneMinus * pulse * controlY +
            pulse * pulse * to.y +
            scatterY;
          const pulseScale = isPrimary
            ? 1 + primaryEmphasis * 0.65
            : 1 - primaryEmphasis * 0.45;
          context.beginPath();
          context.arc(
            x * width,
            y * height,
            (1.3 + state.pathStrength * 2.2) * pulseScale,
            0,
            Math.PI * 2,
          );
          context.fillStyle = `rgba(${branchColor}, ${
            (0.38 + state.pathStrength * 0.5) * pulseScale
          })`;
          context.fill();
        }
      }

      const pointer = pointerRef.current;
      const pointerStrength =
        reducedMotion || pointer.lastActiveAt === null
          ? 0
          : Math.max(
              0,
              1 - Math.max(0, now - pointer.lastActiveAt) / pointerConnectionLifetimeMs,
            );
      const closest = network.nodes.reduce(
        (best, node) => {
          const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
          return distance < best.distance ? { node, distance } : best;
        },
        { node: network.nodes[0], distance: Number.POSITIVE_INFINITY },
      );
      if (pointerStrength > 0 && closest.distance < 0.22) {
        context.beginPath();
        context.moveTo(closest.node.x * width, closest.node.y * height);
        context.lineTo(pointer.x * width, pointer.y * height);
        context.lineWidth = 0.8 + state.pathStrength;
        context.strokeStyle = `rgba(174, 242, 207, ${
          (0.1 + state.pathStrength * 0.34) * pointerStrength
        })`;
        context.stroke();
      }

      for (const node of network.nodes) {
        const jitter = reducedMotion ? 0 : Math.sin(time * 0.7 + node.phase) * 9 * state.jitter;
        const pointerPull = reducedMotion ? 0 : (pointer.x - 0.5) * 16 * node.depth;
        const x = node.x * width + jitter + pointerPull;
        const y =
          node.y * height + Math.cos(time * 0.6 + node.phase) * 7 * state.jitter;
        const hue = node.hue === "pressure" && state.pressure < 0.25 ? "clarity" : node.hue;
        context.beginPath();
        context.arc(x, y, node.radius * node.depth, 0, Math.PI * 2);
        context.fillStyle = `rgba(${colors[hue]}, ${0.28 + node.depth * 0.45})`;
        context.shadowBlur = 15 + node.depth * 18;
        context.shadowColor = `rgba(${colors[hue]}, 0.55)`;
        context.fill();
      }

      context.restore();
      schedule();
    }

    const drawStatic = () => draw(started);
    staticDrawRef.current = reducedMotion ? drawStatic : null;

    function resize() {
      const nextCompact = densityQuery.matches;
      if (nextCompact !== compact) {
        compact = nextCompact;
        network = buildNetwork();
        primaryPath = getPrimaryPath(network);
      }
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reducedMotion) draw(started);
    }

    function leave() {
      pointerRef.current.lastActiveAt = null;
    }

    function move(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) {
        leave();
        return;
      }
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        leave();
        return;
      }
      pointerRef.current = {
        x,
        y,
        lastActiveAt: performance.now(),
      };
    }

    function visibility() {
      visible = !document.hidden;
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      schedule();
    }

    resize();
    addEventListener("resize", resize);
    if (!reducedMotion) {
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerleave", leave);
    }
    document.addEventListener("visibilitychange", visibility);
    schedule();

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      if (!reducedMotion) {
        removeEventListener("pointermove", move);
        removeEventListener("pointerleave", leave);
      }
      document.removeEventListener("visibilitychange", visibility);
      if (staticDrawRef.current === drawStatic) staticDrawRef.current = null;
    };
  }, [reducedMotion, variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`neural-field neural-field--${variant}`}
      aria-hidden="true"
    />
  );
}
