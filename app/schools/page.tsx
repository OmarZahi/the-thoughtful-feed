import type { Metadata } from "next";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { FutureModule } from "@/components/future-module";
import { SectionHeading } from "@/components/section-heading";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "For schools · The Thoughtful Feed" };

const pilotFit = [
  ["Grades 4–12", "A school looking for age-aware learning across one or more current grade bands."],
  ["Shared ownership", "Leaders and educators willing to prepare, deliver, and reflect with the program."],
  ["Responsible learning", "A commitment to useful feedback without publishing or collecting student profiles."],
] as const;

const responsibilities = [
  "Identify the participating grade bands and school point person.",
  "Coordinate educators, delivery conditions, and family communication.",
  "Make room for responsible reflection after lessons and workshops.",
] as const;

const pathway = [
  ["Fit", "Explore school goals, grade bands, and readiness."],
  ["Prepare", "Align delivery, educators, and communication."],
  ["Learn", "Run classroom lessons and facilitated workshops."],
  ["Reflect", "Gather responsible feedback and improve the framework."],
] as const;

export default function SchoolsPage() {
  return (
    <main id="main-content" tabIndex={-1} data-route="schools" data-spatial-chapter="cohort-cluster">
      <SpatialHero
        eyebrow="Schools"
        title="A pilot built around your school."
        body="The founding pilot is designed to fit school context while helping students strengthen digital habits, judgment, safety, and media literacy."
        status="First-year target · 5 pilot schools"
        scene={spatialScenes.schools}
      />

      <section className="section-block cohort-chapter" data-tone="yellow">
        <div className="site-shell cohort-cluster">
          <div className="cohort-cluster__outer">
            <SectionHeading index="01 / Pilot fit" title="A focused learning partnership." body="The pilot is intended for schools ready to deliver practical learning and help the framework improve responsibly." />
            <ol className="cohort-cluster__fit" aria-label="School pilot fit">
              {pilotFit.map(([title, body], index) => (
                <li key={title}>
                  <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                  <strong>{title}</strong>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="cohort-cluster__inner" data-tone="mint">
            <SectionHeading index="02 / Responsibilities" title="What schools prepare." body="Clear ownership at the school level helps the program stay useful, safe, and workable." />
            <ol className="cohort-cluster__responsibilities">
              {responsibilities.map((item, index) => (
                <li key={item}>
                  <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item}</strong>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section-block school-pathway" data-tone="coral">
        <div className="site-shell">
          <SectionHeading index="03 / Delivery pathway" title="From first conversation to reflection." />
          <ol className="pause-grid school-pathway__route" aria-label="School pilot pathway">
            {pathway.map(([title, body], index) => (
              <li className="pause-step" data-tone={["coral", "yellow", "mint", "coral"][index]} key={title}>
                <span>{String(index + 1).padStart(2, "0")} / {title}</span>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block section-block--ink" data-tone="ink">
        <div className="site-shell">
          <SectionHeading index="04 / Future evidence" title="School stories" body="This space is reserved for real school voices once pilots begin." />
          <div className="status-grid">
            <FutureModule title="Pilot-school story" description="A future account of implementation, educator perspective, and lessons learned." />
            <FutureModule title="Educator reflection" description="A future space for teachers and facilitators using the curriculum." />
            <FutureModule title="Student-informed learning" description="Aggregated, privacy-respecting themes from future evaluation, not individual student profiles." />
          </div>
        </div>
      </section>

      <section className="section-block inquiry-chapter" data-tone="yellow" id="inquiry">
        <div className="site-shell inquiry-layout">
          <div className="inquiry-layout__intro">
            <SectionHeading
              index="05 / Inquiry"
              title="Could your school be one of the first five?"
              body="Share the context needed for a focused founding-pilot conversation."
            />
          </div>
          <InquiryForm kind="school" />
        </div>
      </section>
    </main>
  );
}
