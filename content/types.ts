export type NavigationItem = { label: string; href: string };

export type AudienceAction = {
  audience: "school" | "partner";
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
