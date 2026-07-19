import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { SectionHeading } from "@/components/section-heading";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "Partners · The Thoughtful Feed" };

const partnershipTypes = [
  ["Funding", "Support curriculum development, workshop delivery, evaluation, and access for the founding cohort."],
  ["Research", "Help design responsible learning questions and a practical evidence strategy."],
  ["Implementation", "Connect the program with schools, educators, facilitators, and community expertise."],
  ["Strategic collaboration", "Contribute guidance in youth well-being, media literacy, education, and responsible technology."],
] as const;

const commitments = [
  ["Targets stay targets", "We will keep 5 pilot schools and 500 students labeled as first-year targets, not achieved impact."],
  ["Evidence before claims", "Findings will be published only after responsible evaluation and analysis."],
  ["Student privacy", "The public site does not collect student responses, profiles, or social-media information."],
] as const;

const supportPathway = [
  ["Build", "Curriculum development"],
  ["Deliver", "Pilot delivery"],
  ["Learn", "Responsible evaluation"],
  ["Improve", "Refinement"],
] as const;

export default function PartnersPage() {
  return (
    <main id="main-content" tabIndex={-1} data-route="partners" data-spatial-chapter="support-network">
      <SpatialHero
        eyebrow="Partners"
        title="Build the first cohort with us."
        body="Early support creates the time, expertise, and learning conditions needed to build responsibly before scaling."
        status="Partnership inquiries open"
        scene={spatialScenes.partners}
      />

      <section className="section-block support-network-chapter" data-tone="coral">
        <div className="site-shell support-network">
          <SectionHeading index="01 / Support types" title="Support can take more than one form." />
          <div className="support-network__field">
            <p className="support-network__core">Partner support</p>
            <ol className="support-network__nodes" aria-label="Partner support network">
              {partnershipTypes.map(([title, body], index) => (
                <li key={title}>
                  <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section-block" data-tone="violet">
        <div className="site-shell">
          <SectionHeading index="02 / What support enables" title="Build. Deliver. Learn. Improve." body="Support connects the work that happens before a pilot with the learning that must happen after it." />
          <ol className="pause-grid support-route__path" aria-label="Build, deliver, learn, improve pathway">
            {supportPathway.map(([stage, item], index) => (
              <li className="pause-step" data-tone="violet" key={stage}>
                <span>{String(index + 1).padStart(2, "0")} / {stage}</span>
                <h3>{stage}</h3>
                <p>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block section-block--ink" data-tone="ink">
        <div className="site-shell">
          <SectionHeading index="03 / Trust commitments" title="Trust is earned through clear boundaries." />
          <ol className="rule-list rule-list--light">
            {commitments.map(([title, body], index) => (
              <li key={title}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{title}</strong>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="paper">
        <div className="site-shell">
          <SectionHeading index="04 / Recognition" title="Founding partners" body="Confirmed partners and supporters will appear here." />
          <div className="status-grid">
            <FutureModule title="Funding partner" description="Recognition will follow a confirmed role and permission." statusKind="coming-soon" />
            <FutureModule title="Research partner" description="Methods and collaboration will be described only after confirmation." statusKind="coming-soon" />
            <FutureModule title="School network" description="Participating networks will be named with explicit permission." statusKind="coming-soon" />
            <FutureModule title="Advisory network" description="Advisors will appear only after roles and permission are confirmed." statusKind="forming" />
          </div>
        </div>
      </section>

      <div id="inquiry">
        <CtaBanner
          title="Help make responsible development possible."
          body="Prepare your organization, area of interest, and the support or expertise you may contribute."
          primaryLabel="Start a partner conversation"
          primaryHref="/contact#partner"
          secondaryLabel="Review our targets"
          secondaryHref="/impact"
          tone="coral"
        />
      </div>
    </main>
  );
}
