import { AttentionHero } from "../components/home/attention-hero";
import { LivingSignalStory } from "../components/home/living-signal-story";
import { LessonScenario } from "../components/home/lesson-scenario";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";

export default function HomePage() {
  return (
    <main id="main-content">
      <AttentionHero />
      <LivingSignalStory />
      <LessonScenario />
      <CurriculumConstellation />
    </main>
  );
}
