import { AttentionHero } from "../components/home/attention-hero";
import { LivingSignalStory } from "../components/home/living-signal-story";
import { LessonScenario } from "../components/home/lesson-scenario";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { FirstYearGoals } from "../components/home/first-year-goals";
import { AudiencePathways } from "../components/home/audience-pathways";
import { NeuralExperience } from "../components/home/neural-experience";

export default function HomePage() {
  return (
    <main id="main-content">
      <NeuralExperience>
        <AttentionHero />
        <LivingSignalStory />
        <LessonScenario />
        <CurriculumConstellation />
        <FirstYearGoals />
        <AudiencePathways />
      </NeuralExperience>
    </main>
  );
}
