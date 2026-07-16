"use client";

import { AttentionHero } from "./attention-hero";
import { AudiencePathways } from "./audience-pathways";
import { CurriculumConstellation } from "./curriculum-constellation";
import { FirstYearGoals } from "./first-year-goals";
import { LessonScenario } from "./lesson-scenario";
import { LivingSignalStory } from "./living-signal-story";
import { NeuralExperience } from "./neural-experience";

export function NeuralHome() {
  return (
    <NeuralExperience>
      <AttentionHero />
      <LivingSignalStory />
      <LessonScenario />
      <CurriculumConstellation />
      <FirstYearGoals />
      <AudiencePathways />
    </NeuralExperience>
  );
}
