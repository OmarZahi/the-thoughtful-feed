import { AttentionHero } from "../components/home/attention-hero";
import { LivingSignalStory } from "../components/home/living-signal-story";

export default function HomePage() {
  return (
    <main id="main-content">
      <AttentionHero />
      <LivingSignalStory />
    </main>
  );
}
