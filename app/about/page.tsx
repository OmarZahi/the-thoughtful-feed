import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { SectionHeading } from "@/components/section-heading";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "About · The Thoughtful Feed" };

const principles = [
  ["Human before digital", "Technology is part of the context. Student dignity, relationships, and agency come first."],
  ["Practice before preaching", "Students need chances to rehearse decisions, not only hear rules."],
  ["Evidence before claims", "Targets, intended outcomes, and verified results must stay distinct."],
  ["Grow with schools", "The framework improves through thoughtful partnership and honest feedback."],
] as const;

const principleTones = ["yellow", "coral", "mint", "paper"] as const;

export default function AboutPage() {
  return (
    <main data-route="about" data-spatial-chapter="origin-field" id="main-content" tabIndex={-1}>
      <SpatialHero
        eyebrow="About"
        title="Why this work exists."
        body="The Thoughtful Feed begins with a practical question: what would it look like to teach young people how to live well online, not only warn them about what could go wrong?"
        status="Early-stage program"
        scene={spatialScenes.about}
      />

      <section className="section-block origin-field-chapter" data-tone="mint">
        <div className="site-shell origin-field">
          <div className="origin-field__founder">
            <SectionHeading index="01 / Origin" title="Founder’s note" />
            <blockquote className="quote-block">
              The idea began close to home: seeing my younger sister, my siblings, and children around me struggle to build a healthy relationship with social media. I wanted young people to have practical tools—not fear—to understand what they feel, what influences them, and what they can choose next.
            </blockquote>
          </div>

          <section className="origin-field__principles" aria-labelledby="about-principles-title">
            <div className="origin-field__principles-heading">
              <p className="section-heading__index">02 / Expanding field</p>
              <h2 id="about-principles-title">How we intend to build.</h2>
            </div>
            <ol>
              {principles.map(([title, body], index) => (
                <li className="about-principle" data-tone={principleTones[index]} key={title}>
                  <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </section>

      <section className="section-block origin-field__boundary" data-tone="paper">
        <div className="site-shell">
          <SectionHeading index="03 / Outer boundary" title="Team and advisors" body="No team or advisor profiles are being claimed yet. Verified names, roles, and backgrounds will appear only when finalized and approved for publication." />
          <div className="status-grid about-status-rows">
            <FutureModule title="Founder profile" description="A complete biography, role, and professional background will appear when finalized." statusKind="in-development" />
            <FutureModule title="Curriculum development team" description="Future profiles for educators, learning designers, and youth well-being contributors." statusKind="forming" />
            <FutureModule title="Advisors" description="Confirmed advisors in education, media literacy, research, and responsible technology." statusKind="forming" />
            <FutureModule title="Student and educator voice" description="A responsible future model for informing development without publishing student data." />
          </div>
        </div>
      </section>

      <CtaBanner
        title="Want to help build this thoughtfully?"
        body="We welcome conversations with educators, curriculum experts, researchers, funders, and implementation partners."
        primaryLabel="Introduce yourself"
        primaryHref="/contact#collaborate"
      />
    </main>
  );
}
