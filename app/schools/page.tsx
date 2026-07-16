import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { FutureModule } from "../../components/future-module";
import { PageHero } from "../../components/page-hero";

export const metadata: Metadata = { title: "For schools · The Thoughtful Feed" };

const receives = ["Age-aware classroom lessons for grades 4–12", "Facilitated workshops that turn concepts into practice", "Implementation guidance for school leaders and educators", "A structured feedback loop to improve the curriculum responsibly"];

export default function SchoolsPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="For schools" title="Bring thoughtful digital learning to your school." body="Join a founding pilot designed to help students build healthier habits, stronger judgment, online safety, and media literacy." accent="First-year goal · 5 pilot schools" />
      <section className="content-section site-shell"><div className="split-section"><div className="section-heading"><p className="eyebrow">A learning partnership</p><h2>What schools receive.</h2><p>The pilot is structured around practical delivery and honest learning—not a one-size-fits-all rollout.</p></div><div className="feature-list">{receives.map((item, index) => <div key={item}><span>0{index + 1}</span><p>{item}</p></div>)}</div></div></section>
      <section className="content-section content-section--light"><div className="site-shell"><div className="section-heading"><p className="eyebrow eyebrow--dark">Pilot pathway</p><h2>From first conversation to reflection.</h2></div><ol className="timeline"><li><strong>Fit</strong><span>Explore school goals, grade bands, and readiness.</span></li><li><strong>Prepare</strong><span>Align delivery, educators, schedule, and communication.</span></li><li><strong>Learn</strong><span>Run classroom lessons and facilitated workshops.</span></li><li><strong>Reflect</strong><span>Gather responsible feedback and improve the framework.</span></li></ol></div></section>
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">Future evidence</p><h2>School stories</h2><p>This space is ready for real school voices once pilots begin.</p></div><div className="future-grid"><FutureModule title="Pilot-school story" description="A future account of implementation, educator perspective, and lessons learned." /><FutureModule title="Educator reflection" description="A future space for the voices of teachers and facilitators using the curriculum." /><FutureModule title="Student-informed learning" description="Aggregated, privacy-respecting themes from future evaluation—not individual student profiles." /></div></section>
      <div id="inquiry" className="site-shell"><CtaBanner title="Could your school be one of the first five?" body="Tell us about your students, priorities, and the grade bands you want to serve." primaryLabel="Start a school conversation" primaryHref="/contact#school" secondaryLabel="Read the curriculum" secondaryHref="/curriculum" /></div>
    </main>
  );
}
