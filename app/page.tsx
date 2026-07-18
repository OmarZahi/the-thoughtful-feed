import { AudiencePathways } from "@/components/home/audience-pathways";
import { CapabilityTable } from "@/components/home/capability-table";
import { CurriculumConstellation } from "@/components/home/curriculum-constellation";
import { FirstYearGoals } from "@/components/home/first-year-goals";
import { HomeHero } from "@/components/home/home-hero";
import { LessonScenario } from "@/components/home/lesson-scenario";
import { PauseProtocol } from "@/components/home/pause-protocol";
import { SignalProcession } from "@/components/home/signal-procession";
import { SectionHeading } from "@/components/section-heading";

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <HomeHero />
      <SignalProcession />

      <section className="section-block" data-tone="paper">
        <div className="site-shell">
          <SectionHeading
            index="01 / Shared capabilities"
            title="Four practical capabilities for life online."
            body="The same capability framework grows with students from grades 4–5 through 9–12."
          />
          <CapabilityTable />
        </div>
      </section>

      <section className="section-block" data-tone="yellow">
        <div className="site-shell">
          <SectionHeading
            index="02 / Pause protocol"
            title="Three questions before the next move."
            body="A reusable pause gives students a practical way to notice pressure, assess influence, and choose deliberately."
          />
          <PauseProtocol />
        </div>
      </section>

      <section className="section-block" data-tone="ink">
        <div className="site-shell">
          <SectionHeading
            index="03 / Lesson moment"
            title="Practice the pause before it matters."
            body="Students work through recognizable situations, discuss tradeoffs, and rehearse choices together."
          />
          <LessonScenario />
        </div>
      </section>

      <section className="section-block" data-tone="mint">
        <div className="site-shell">
          <SectionHeading
            index="04 / Grade bands"
            title="The focus changes as students grow."
            body="Explore the current learning focus for each grade band without treating development as a fixed script."
          />
          <CurriculumConstellation />
        </div>
      </section>

      <section className="section-block" data-tone="violet">
        <div className="site-shell">
          <SectionHeading
            index="05 / First year"
            title="Start focused. Learn carefully."
            body="These numbers are first-year targets, not verified outcomes. A focused pilot creates room for useful feedback and responsible evaluation."
          />
          <FirstYearGoals />
        </div>
      </section>

      <section className="section-block" data-tone="paper">
        <div className="site-shell">
          <SectionHeading
            index="06 / Ways in"
            title="Schools and partners build the first cohort together."
            body="Each audience has a distinct role, a direct next step, and the same visibility into what is still being built."
          />
          <AudiencePathways />
        </div>
      </section>
    </main>
  );
}
