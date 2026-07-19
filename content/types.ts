export type NavigationItem = { label: string; href: string };

export type SignalTone = "paper" | "ink" | "yellow" | "coral" | "violet" | "mint";

export type AudienceKey = "school" | "partner" | "collaborator";

export type StatusKind =
  | "target"
  | "in-development"
  | "forming"
  | "coming-soon";

export type AudienceAction = {
  audience: AudienceKey;
  label: string;
  href: string;
  description: string;
};

export type GradeBand = "4–5" | "6–8" | "9–12";

export type Capability = {
  id: "habits" | "judgment" | "safety" | "literacy";
  title: string;
  summary: string;
  examples: Record<GradeBand, string>;
};

export type SpatialSceneKey =
  | "attention" | "curriculum" | "schools" | "partners"
  | "impact" | "about" | "faq" | "contact";

export type SpatialNode = {
  id: string;
  index: string;
  label: string;
  tone: SignalTone;
  x: number;
  y: number;
  statusKind?: StatusKind;
};

export type SpatialScene = {
  key: SpatialSceneKey;
  label: string;
  centerMark: string;
  nodes: readonly SpatialNode[];
};
