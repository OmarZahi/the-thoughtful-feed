import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { FutureModule } from "../../components/future-module";
import { PageHero } from "../../components/page-hero";
import { homeContent } from "../../content/home";

export const metadata: Metadata = { title: "Curriculum · The Thoughtful Feed" };

const bands = [
  { title: "Grades 4–5 · Foundations", topics: "Emotions and attention · Privacy basics · Online kindness · Healthy routines · Trusted adults" },
  { title: "Grades 6–8 · Navigation", topics: "Group chats · Identity and belonging · Algorithms · Misinformation · Boundaries and conflict" },
  { title: "Grades 9–12 · Agency", topics: "Persuasive design · Digital reputation · Civic media literacy · Relationships · Self-regulation" },
];

export default function CurriculumPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="Curriculum" title="A curriculum for life online." body="Classroom lessons and facilitated workshops help students understand what shapes their online choices—and practice what to do next." accent="Grades 4–12 · Blended learning" />
      <section className="content-section site-shell">
        <div className="section-heading"><p className="eyebrow">Four capabilities</p><h2>Skills students can carry beyond the classroom.</h2></div>
        <div className="card-grid card-grid--four">{homeContent.capabilities.map((item, index) => <article className="content-card" key={item.id}><span className="card-index">0{index + 1}</span><h3>{item.title}</h3><p>{item.summary}</p></article>)}</div>
      </section>
      <section className="content-section content-section--light">
        <div className="site-shell"><div className="section-heading"><p className="eyebrow eyebrow--dark">Age-aware learning</p><h2>One framework. Three developmental stages.</h2></div><div className="band-list">{bands.map((band) => <article key={band.title}><h3>{band.title}</h3><p>{band.topics}</p></article>)}</div></div>
      </section>
      <section className="content-section site-shell">
        <div className="section-heading"><p className="eyebrow">Curriculum status</p><h2>Curriculum development</h2><p>The framework is intentionally evolving through educator input, age-aware design, and future pilot feedback.</p></div>
        <div className="future-grid"><FutureModule title="Detailed scope and sequence" description="A unit-by-unit view with learning objectives, lesson length, and workshop connections." status="Evolving framework" /><FutureModule title="Standards alignment" description="A future alignment map will be published after expert review and pilot refinement." /><FutureModule title="Educator materials" description="Facilitation notes, classroom slides, discussion prompts, and implementation guidance." /><FutureModule title="Family resources" description="Conversation guides that help caregivers reinforce healthy digital habits at home." /></div>
      </section>
      <div className="site-shell"><CtaBanner title="Help shape a curriculum schools can use." body="We are inviting educators and school leaders to inform the founding framework." primaryLabel="Start a curriculum conversation" primaryHref="/contact#school" secondaryLabel="Explore school pilots" secondaryHref="/schools" /></div>
    </main>
  );
}
