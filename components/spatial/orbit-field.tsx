import type { SpatialScene } from "@/content/types";
import { cn } from "@/lib/utils";
import { SignalNode } from "./signal-node";

export function OrbitField({ scene, className }: { scene: SpatialScene; className?: string }) {
  const captionId = `${scene.key}-field-caption`;

  return (
    <figure className={cn("orbit-field", "spatial-field", className)} data-spatial-scene={scene.key} aria-labelledby={captionId}>
      <figcaption className="sr-only" id={captionId}>{scene.label}</figcaption>
      <div className="orbit-field__rings" aria-hidden="true">
        <i className="orbit-field__ring" />
        <i className="orbit-field__ring" />
        <i className="orbit-field__ring" />
      </div>
      <span className="orbit-field__center" aria-hidden="true">{scene.centerMark}</span>
      <ol className="orbit-field__nodes">
        {scene.nodes.map((node) => <SignalNode key={node.id} node={node} />)}
      </ol>
    </figure>
  );
}
