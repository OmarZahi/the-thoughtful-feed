import { SpatialHero } from "@/components/spatial/spatial-hero";
import { homeContent } from "@/content/home";
import { spatialScenes } from "@/content/spatial-scenes";

export function HomeHero() {
  return (
    <SpatialHero
      eyebrow={homeContent.hero.eyebrow}
      title="Your attention has a shape."
      body={homeContent.hero.body}
      scene={spatialScenes.attention}
      actions={[
        { label: "For schools", href: "/schools" },
        { label: "For partners", href: "/partners" },
      ]}
    />
  );
}
