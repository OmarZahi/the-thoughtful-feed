import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { FutureModule } from "@/components/future-module";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { homeContent } from "@/content/home";

export const metadata: Metadata = { title: "Curriculum · The Thoughtful Feed" };

const bands = [
  {
    title: "Grades 4–5 · Foundations",
    topics: "Emotions and attention · Privacy basics · Online kindness · Healthy routines · Trusted adults",
  },
  {
    title: "Grades 6–8 · Navigation",
    topics: "Group chats · Identity and belonging · Algorithms · Misinformation · Boundaries and conflict",
  },
  {
    title: "Grades 9–12 · Agency",
    topics: "Persuasive design · Digital reputation · Civic media literacy · Relationships · Self-regulation",
  },
] as const;

const delivery = [
  ["Classroom lessons", "Introduce shared language and age-aware concepts."],
  ["Facilitated workshops", "Practice decisions through recognizable online situations."],
  ["Discussion tools", "Help educators hold useful, non-judgmental conversations."],
  ["Reflection", "Give students space to connect learning with their own choices."],
] as const;

export default function CurriculumPage() {
  return (
    <main id="main-content" tabIndex={-1} data-route="curriculum">
      <PageHero
        eyebrow="Curriculum"
        title="Practical learning for life online."
        body="Classroom lessons and facilitated workshops help students understand what shapes their choices and practice what to do next."
        accent="Grades 4–12 · In development"
        tone="violet"
        mark="04"
      />

      <section className="section-block" data-tone="violet">
        <div className="site-shell">
          <SectionHeading
            index="01 / Capabilities"
            title="Skills students can carry beyond the classroom."
            body="The framework connects habits, judgment, safety, and media literacy without reducing life online to a list of warnings."
          />
          <ol className="rule-list rule-list--light">
            {homeContent.capabilities.map((item, index) => (
              <li key={item.id}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.title}</strong>
                <p>{item.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="yellow">
        <div className="site-shell">
          <SectionHeading
            index="02 / Grade bands"
            title="One framework. Three developmental stages."
            body="The questions deepen as students gain independence and encounter more complex social and informational systems."
          />
          <ol className="rule-list">
            {bands.map((band, index) => (
              <li key={band.title}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{band.title}</strong>
                <p>{band.topics}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="paper">
        <div className="site-shell split-layout">
          <SectionHeading
            index="03 / Delivery"
            title="Built for practice, not passive instruction."
            body="The blended model connects classroom learning, guided rehearsal, conversation, and reflection."
          />
          <ol className="pause-grid" aria-label="Curriculum delivery model">
            {delivery.map(([title, body], index) => (
              <li className="pause-step" data-tone={["violet", "yellow", "mint", "coral"][index]} key={title}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{title}</strong>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block section-block--ink" data-tone="ink">
        <div className="site-shell split-layout">
          <SectionHeading
            index="04 / Sample lesson"
            title="A pause students can use anywhere."
            body="A shared three-question routine helps students notice a response before deciding what comes next."
          />
          <ol className="rule-list rule-list--light">
            {homeContent.pausePrompts.map((prompt, index) => (
              <li key={prompt}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{prompt}</strong>
                <span>Pause protocol</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" data-tone="paper">
        <div className="site-shell">
          <SectionHeading
            index="05 / Status"
            title="Curriculum development"
            body="The framework is intentionally evolving through educator input, age-aware design, and future pilot feedback."
          />
          <div className="status-grid">
            <FutureModule title="Detailed scope and sequence" description="A unit-level view will be published after the framework is sufficiently developed." statusKind="in-development" />
            <FutureModule title="Standards alignment" description="An alignment map will follow expert review and pilot refinement." />
            <FutureModule title="Educator materials" description="Facilitation notes, classroom slides, discussion prompts, and implementation guidance." />
            <FutureModule title="Family resources" description="Conversation guides intended to reinforce healthy digital habits at home." />
          </div>
        </div>
      </section>

      <CtaBanner
        title="Help shape a curriculum schools can use."
        body="Educators and school leaders can inform the founding framework."
        primaryLabel="Start a curriculum conversation"
        primaryHref="/contact#school"
        secondaryLabel="Explore school pilots"
        secondaryHref="/schools"
      />
    </main>
  );
}
