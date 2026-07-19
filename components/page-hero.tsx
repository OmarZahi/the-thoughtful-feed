import { SpatialHero } from "@/components/spatial/spatial-hero";
import { spatialScenes } from "@/content/spatial-scenes";
import type { SignalTone, SpatialSceneKey } from "@/content/types";

type LegacyPageEyebrow = "Curriculum" | "Schools" | "Partners" | "Impact" | "About" | "FAQ" | "Contact";

type PageHeroProps = {
  eyebrow: LegacyPageEyebrow;
  title: string;
  body: string;
  accent?: string;
  tone: SignalTone;
  mark: string;
  markLabel?: string;
};

const sceneByEyebrow = {
  Curriculum: "curriculum",
  Schools: "schools",
  Partners: "partners",
  Impact: "impact",
  About: "about",
  FAQ: "faq",
  Contact: "contact",
} satisfies Record<LegacyPageEyebrow, SpatialSceneKey>;

export function PageHero({ eyebrow, title, body, accent }: PageHeroProps) {
  const scene = spatialScenes[sceneByEyebrow[eyebrow]];

  return <SpatialHero eyebrow={eyebrow} title={title} body={body} status={accent} scene={scene} />;
}
