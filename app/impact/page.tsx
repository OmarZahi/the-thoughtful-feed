import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { homeContent } from "@/content/home";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "Impact · The Thoughtful Feed" };

const intendedOutcomes = [
  "Recognize attention-grabbing and persuasive patterns.",
  "Create a pause before reacting to pressure.",
  "Make safer, kinder, and more informed choices.",
  "Understand how algorithms and information influence them.",
] as const;

export default function ImpactPage() {
  return (
    <main data-route="impact" id="main-content" tabIndex={-1} data-spatial-chapter="evidence-radar">
      <SpatialHero
        eyebrow="Impact"
        title="Targets first. Evidence when it exists."
        body="This page separates first-year targets, intended outcomes, planned evaluation, and future evidence so early ambition is never presented as a verified result."
        status="No impact claims yet"
        scene={spatialScenes.impact}
      />

      <div className="section-block evidence-radar-chapter" data-tone="paper">
        <div className="site-shell evidence-radar">
          <section className="evidence-radar__band" aria-labelledby="impact-targets-title">
            <span className="evidence-radar__ring" aria-hidden="true" />
            <div className="evidence-radar__content">
              <p className="section-heading__index">01 / Closest to origin</p>
              <h2 id="impact-targets-title">First-year targets</h2>
              <h3>A focused starting point.</h3>
              <p>These are program targets only. They do not describe completed delivery or achieved outcomes.</p>
              <div className="evidence-radar__targets">
                {homeContent.targets.map((target) => (
                  <article data-metric key={target.label}>
                    <span className="index-label">First-year target</span>
                    <strong>{`${target.value} ${target.label}`}</strong>
                    <p>Target, not verified impact.</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="evidence-radar__band" aria-labelledby="impact-outcomes-title">
            <span className="evidence-radar__ring" aria-hidden="true" />
            <div className="evidence-radar__content">
              <p className="section-heading__index">02 / Next ring</p>
              <h2 id="impact-outcomes-title">Intended outcomes</h2>
              <h3>What we hope students become more able to do.</h3>
              <p>These outcomes describe the direction of the curriculum, not measured results.</p>
              <ol className="evidence-radar__list">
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

          <section className="evidence-radar__band" aria-labelledby="impact-evaluation-title">
            <span className="evidence-radar__ring" aria-hidden="true" />
            <div className="evidence-radar__content">
              <p className="section-heading__index">03 / Planned ring</p>
              <h2 id="impact-evaluation-title">Evaluation plans</h2>
              <h3>Research and evaluation</h3>
              <p>Learning questions, methods, privacy boundaries, and indicators will be published before results are claimed.</p>
              <div className="status-grid evidence-radar__modules">
                <FutureModule title="Evaluation framework" description="Planned learning questions, indicators, methods, and limitations." />
                <FutureModule title="Research collaboration" description="A future home for confirmed research partners, methods, and ethical review." />
                <FutureModule title="Findings and reports" description="Verified findings can appear after a cohort and responsible analysis." />
              </div>
            </div>
          </section>

          <section className="evidence-radar__band" aria-labelledby="impact-evidence-title">
            <span className="evidence-radar__ring" aria-hidden="true" />
            <div className="evidence-radar__content">
              <p className="section-heading__index">04 / Outer edge</p>
              <h2 id="impact-evidence-title">Future evidence</h2>
              <h3>Case studies</h3>
              <p>These modules remain explicitly incomplete until real implementation and evidence exist.</p>
              <div className="status-grid evidence-radar__modules">
                <FutureModule title="School implementation case study" description="Future documentation of context, delivery, learning, and limitations." />
                <FutureModule title="Curriculum learning brief" description="Future synthesis of what changed in the framework and why." />
              </div>
            </div>
          </section>
        </div>
      </div>

      <CtaBanner
        title="Help build evidence responsibly."
        body="We welcome partners who care about useful evaluation, honest limitations, and student privacy."
        primaryLabel="Discuss research or funding"
        primaryHref="/partners#inquiry"
      />
    </main>
  );
}
