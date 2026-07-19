import type { StatusKind } from "@/content/types";

export const statusLabels = {
  target: "First-year target",
  "in-development": "In development",
  forming: "Forming",
  "coming-soon": "Coming soon",
} satisfies Record<StatusKind, string>;
