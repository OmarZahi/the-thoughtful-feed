import type { CSSProperties } from "react";
import type { SpatialNode } from "@/content/types";
import { cn } from "@/lib/utils";

export function SignalNode({ node }: { node: SpatialNode }) {
  return (
    <li
      className={cn("signal-node", `signal-node--${node.tone}`)}
      data-status-kind={node.statusKind}
      data-tone={node.tone}
      style={{ "--node-x": `${node.x}%`, "--node-y": `${node.y}%` } as CSSProperties}
    >
      <span className="signal-node__index">{node.index}</span>
      <span className="signal-node__label">{node.label}</span>
    </li>
  );
}
