import { SpatialHero } from "@/components/spatial/spatial-hero";
import { homeContent } from "@/content/home";
import { spatialScenes } from "@/content/spatial-scenes";

export function HomeHero() {
  return (
    <SpatialHero
      eyebrow={homeContent.hero.eyebrow}
      title={homeContent.hero.title}
      body={homeContent.hero.body}
      scene={spatialScenes.attention}
      actions={[
        { label: "For schools", href: "/schools#inquiry" },
        { label: "For partners", href: "/partners#inquiry" },
      ]}
    />
  );
}
