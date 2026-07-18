import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = { title: "Partners · The Thoughtful Feed" };

const partnershipTypes = [
  ["Funding", "Support curriculum development, workshop delivery, evaluation, and access for the founding cohort."],
  ["Research", "Help design responsible learning questions and a practical evidence strategy."],
  ["Implementation", "Connect the program with schools, educators, facilitators, and community expertise."],
  ["Strategic collaboration", "Contribute guidance in youth well-being, media literacy, education, and responsible technology."],
] as const;

const commitments = [
  ["Targets stay targets", "We will not present 5 pilot schools or 500 students as achieved impact."],
  ["Evidence before claims", "Findings will be published only after responsible evaluation and analysis."],
  ["Student privacy", "The public site does not collect student responses, profiles, or social-media information."],
] as const;

export default function PartnersPage() {
  return (
    <main id="main-content" tabIndex={-1} data-route="partners">
      <PageHero
        eyebrow="Partners"
        title="Build the first cohort with us."
        body="Early support creates the time, expertise, and learning conditions needed to build responsibly before scaling."
        accent="First-year target · 500 students"
        tone="coral"
        mark="↗"
      />

      <section className="section-block" data-tone="coral">
        <div className="site-shell">
          <SectionHeading index="01 / Support types" title="Support can take more than one form." />
          <ol className="rule-list">
            {partnershipTypes.map(([title, body], index) => (
              <li key={title}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{title}</strong>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="violet">
        <div className="site-shell">
          <SectionHeading index="02 / What support enables" title="Build. Deliver. Learn. Improve." body="Support connects the work that happens before a pilot with the learning that must happen after it." />
          <ol className="pause-grid" aria-label="What partner support enables">
            {["Curriculum development", "Pilot delivery", "Responsible evaluation", "Refinement"].map((item, index) => (
              <li className="pause-step" data-tone="violet" key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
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
