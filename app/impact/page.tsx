import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { homeContent } from "@/content/home";

export const metadata: Metadata = { title: "Impact · The Thoughtful Feed" };

const intendedOutcomes = [
  "Recognize attention-grabbing and persuasive patterns.",
  "Create a pause before reacting to pressure.",
  "Make safer, kinder, and more informed choices.",
  "Understand how algorithms and information influence them.",
] as const;

export default function ImpactPage() {
  return (
    <main data-route="impact" id="main-content" tabIndex={-1}>
      <PageHero
        eyebrow="Impact"
        title="Targets first. Evidence when it exists."
        body="This page separates first-year targets, intended outcomes, planned evaluation, and future evidence so early ambition is never presented as a verified result."
        accent="No impact claims yet"
        tone="violet"
        mark="500"
        markLabel="500 students / First-year target"
      />

      <section className="section-block impact-targets" data-tone="violet">
        <div className="site-shell">
          <SectionHeading index="01 / First-year targets" title="A focused starting point." body="These are program targets only. They do not describe completed delivery or achieved outcomes." />
          <div className="metric-grid">
            {homeContent.targets.map((target) => (
              <article className="metric-item" data-metric key={target.label}>
                <span className="index-label">First-year target</span>
                <strong>{target.value}</strong>
                <h3>{target.label}</h3>
                <p>Target, not verified impact.</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block impact-outcomes" data-tone="mint">
        <div className="site-shell">
          <SectionHeading index="02 / Intended outcomes" title="What we hope students become more able to do." body="These outcomes describe the direction of the curriculum, not measured results." />
          <ol className="rule-list">
            {intendedOutcomes.map((outcome, index) => (
              <li key={outcome}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{outcome}</strong>
                <span>Intended outcome</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="paper">
        <div className="site-shell">
          <SectionHeading index="03 / Evaluation plans" title="Research and evaluation" body="Learning questions, methods, privacy boundaries, and indicators will be published before results are claimed." />
          <div className="status-grid">
            <FutureModule title="Evaluation framework" description="Planned learning questions, indicators, methods, and limitations." />
            <FutureModule title="Research collaboration" description="A future home for confirmed research partners, methods, and ethical review." />
            <FutureModule title="Findings and reports" description="Verified findings can appear after a cohort and responsible analysis." />
          </div>
        </div>
      </section>

      <section className="section-block" data-tone="ink">
        <div className="site-shell">
          <SectionHeading index="04 / Future evidence" title="Case studies" body="These modules remain explicitly incomplete until real implementation and evidence exist." />
          <div className="status-grid">
            <FutureModule title="School implementation case study" description="Future documentation of context, delivery, learning, and limitations." />
            <FutureModule title="Curriculum learning brief" description="Future synthesis of what changed in the framework and why." />
          </div>
        </div>
      </section>

      <CtaBanner
        title="Help build evidence responsibly."
        body="We welcome partners who care about useful evaluation, honest limitations, and student privacy."
        primaryLabel="Discuss research or funding"
        primaryHref="/contact#partner"
      />
    </main>
  );
}
