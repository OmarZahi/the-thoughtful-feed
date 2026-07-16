import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { FutureModule } from "../../components/future-module";
import { PageHero } from "../../components/page-hero";
import { homeContent } from "../../content/home";

export const metadata: Metadata = { title: "Impact · The Thoughtful Feed" };

export default function ImpactPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="Impact" title="Goals now. Evidence as we learn." body="We are building the measurement foundation before making claims. This page distinguishes clearly between what we intend to do and what has been achieved." accent="Transparent from the beginning" />
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">First-year targets</p><h2>A focused starting point.</h2></div><div className="target-grid">{homeContent.targets.map((target) => <article key={target.label}><span>{target.value}</span><h3>{target.label}</h3><p>{target.qualifier}</p></article>)}</div></section>
      <section className="content-section content-section--light"><div className="site-shell"><div className="section-heading"><p className="eyebrow eyebrow--dark">Intended student outcomes</p><h2>What we hope students become more able to do.</h2></div><div className="outcome-list"><p>Recognize attention-grabbing and persuasive patterns.</p><p>Create a pause before reacting to pressure.</p><p>Make safer, kinder, and more informed choices.</p><p>Understand how algorithms and information influence them.</p></div></div></section>
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">Evidence foundation</p><h2>Research and evaluation</h2></div><div className="future-grid"><FutureModule title="Evaluation framework" description="Learning questions, methods, privacy boundaries, and indicators will be published before results are claimed." /><FutureModule title="Research collaboration" description="A future home for confirmed research partners, methods, and ethical review." /><FutureModule title="Findings and reports" description="Verified findings will replace this module after the first cohort and responsible analysis." /></div></section>
      <section className="content-section site-shell content-section--tight"><div className="section-heading"><p className="eyebrow">Stories with evidence</p><h2>Case studies</h2></div><div className="future-grid"><FutureModule title="School implementation case study" description="Future documentation of context, delivery, learning, and limitations." /><FutureModule title="Curriculum learning brief" description="Future synthesis of what changed in the framework and why." /></div></section>
      <div className="site-shell"><CtaBanner title="Help us build evidence responsibly." body="We welcome partners who care about useful evaluation, honest limitations, and student privacy." primaryLabel="Discuss research or funding" primaryHref="/contact#partner" /></div>
    </main>
  );
}
