import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { FutureModule } from "../../components/future-module";
import { PageHero } from "../../components/page-hero";

export const metadata: Metadata = { title: "About · The Thoughtful Feed" };

export default function AboutPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="About" title="Built from a deeply personal question." body="What would it look like to teach young people how to live well online—not only warn them about what could go wrong?" accent="Warmth, agency, and practical learning" />
      <section className="content-section site-shell"><div className="founder-note"><div><p className="eyebrow">Origin</p><h2>Founder’s note</h2></div><blockquote>“The idea began close to home: seeing my younger sister, my siblings, and children around me struggle to build a healthy relationship with social media. I wanted young people to have practical tools—not fear—to understand what they feel, what influences them, and what they can choose next.”</blockquote></div></section>
      <section className="content-section content-section--light"><div className="site-shell"><div className="section-heading"><p className="eyebrow eyebrow--dark">Guiding principles</p><h2>How we intend to build.</h2></div><div className="principles"><article><strong>Human before digital</strong><p>Technology is part of the context. Student dignity, relationships, and agency come first.</p></article><article><strong>Practice before preaching</strong><p>Students need chances to rehearse decisions, not only hear rules.</p></article><article><strong>Evidence before claims</strong><p>We will distinguish targets, intended outcomes, and verified results.</p></article><article><strong>Grow with schools</strong><p>The framework improves through thoughtful partnership and honest feedback.</p></article></div></div></section>
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">People behind the work</p><h2>Team and advisors</h2><p>The structure is ready to introduce people as the founding team and advisory network take shape.</p></div><div className="future-grid"><FutureModule title="Founder profile" description="A complete founder biography, role, and professional background will appear here when finalized." status="Profile in preparation" /><FutureModule title="Curriculum development team" description="Future profiles for educators, learning designers, and youth well-being contributors." /><FutureModule title="Advisors" description="Confirmed advisors in education, media literacy, research, and responsible technology." /><FutureModule title="Student and educator voice" description="A responsible future model for informing development without publishing student data." /></div></section>
      <div className="site-shell"><CtaBanner title="Want to help build this thoughtfully?" body="We welcome conversations with educators, curriculum experts, researchers, funders, and implementation partners." primaryLabel="Introduce yourself" primaryHref="/contact#collaborate" /></div>
    </main>
  );
}
