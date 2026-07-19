import { AudiencePathways, ClosingPathways } from "@/components/home/audience-pathways";
import { CapabilityTable } from "@/components/home/capability-table";
import { CurriculumConstellation } from "@/components/home/curriculum-constellation";
import { FirstYearGoals } from "@/components/home/first-year-goals";
import { HomeHero } from "@/components/home/home-hero";
import { LessonScenario } from "@/components/home/lesson-scenario";
import { PauseProtocol } from "@/components/home/pause-protocol";
import { SignalProcession } from "@/components/home/signal-procession";
import { SpatialBand } from "@/components/spatial/spatial-band";

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <HomeHero />
      <SignalProcession />

      <SpatialBand
        id="ways-in"
        index="01 / Program and entry points"
        title="Schools and partners build the first cohort together."
        body="Each audience has a distinct role, a direct next step, and the same visibility into what is still being built."
        tone="paper"
      >
        <AudiencePathways />
      </SpatialBand>

      <SpatialBand
        id="capabilities"
        index="02 / Shared capabilities"
        title="Four practical capabilities for life online."
        body="The same capability framework grows with students from grades 4–5 through 9–12."
        tone="paper"
      >
        <CapabilityTable />
      </SpatialBand>

      <SpatialBand
        id="pause-protocol"
        index="03 / Pause protocol"
        title="Three questions before the next move."
        body="A reusable pause gives students a practical way to notice pressure, assess influence, and choose deliberately."
        tone="yellow"
      >
        <PauseProtocol />
      </SpatialBand>

      <SpatialBand
        id="lesson-moment"
        index="04 / Lesson moment"
        title="Practice the pause before it matters."
        body="Students work through recognizable situations, discuss tradeoffs, and rehearse choices together."
        tone="paper"
      >
        <LessonScenario />
      </SpatialBand>

      <SpatialBand
        id="grade-bands"
        index="05 / Grade bands"
        title="The focus changes as students grow."
        body="Explore the current learning focus for each grade band without treating development as a fixed script."
        tone="mint"
      >
        <CurriculumConstellation />
      </SpatialBand>

      <SpatialBand
        id="first-year-targets"
        index="06 / First year"
        title="Start focused. Learn carefully."
        body="These numbers are first-year targets, not verified outcomes. A focused pilot creates room for useful feedback and responsible evaluation."
        tone="paper"
      >
        <FirstYearGoals />
      </SpatialBand>

      <SpatialBand
        id="evidence-and-privacy"
        index="07 / Evidence and privacy"
        title="Clear guardrails before claims."
        body="Learning questions, methods, privacy boundaries, and indicators will be published before results are claimed."
        tone="ink"
      >
        <ul className="evidence-guardrails" aria-label="Evidence and privacy guardrails">
          <li>
            <span className="rule-index">01 / Privacy</span>
            <strong>The public site does not collect student responses, profiles, progress, or social-media information.</strong>
          </li>
          <li>
            <span className="rule-index">02 / Evidence</span>
            <strong>Five pilot schools and 500 students are first-year targets only. Evidence will be labeled as such when it exists.</strong>
          </li>
        </ul>
      </SpatialBand>

      <SpatialBand
        id="take-part"
        index="08 / Take part"
        title="Choose your place in the first cohort."
        body="Schools and partners have distinct roles and equal routes into the work."
        tone="coral"
      >
        <ClosingPathways />
      </SpatialBand>
    </main>
  );
}
