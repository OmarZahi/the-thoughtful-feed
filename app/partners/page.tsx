import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { FutureModule } from "../../components/future-module";
import { PageHero } from "../../components/page-hero";

export const metadata: Metadata = { title: "Funders & partners · The Thoughtful Feed" };

const partnershipTypes = [
  { title: "Funding", body: "Support curriculum development, workshop delivery, evaluation, and access for the founding cohort." },
  { title: "Research", body: "Help design responsible learning questions and a practical evidence strategy." },
  { title: "Implementation", body: "Connect the program with schools, educators, facilitators, and community expertise." },
  { title: "Strategic collaboration", body: "Contribute guidance in youth well-being, media literacy, education, and responsible technology." },
];

export default function PartnersPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="Funders & partners" title="Help build the first 500-student cohort." body="Early support creates the time, expertise, and learning conditions needed to build responsibly before scaling." accent="Founding-year target · 500 students" />
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">Ways to partner</p><h2>Support can take more than one form.</h2></div><div className="card-grid">{partnershipTypes.map((item, index) => <article className="content-card content-card--glow" key={item.title}><span className="card-index">0{index + 1}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div></section>
      <section className="content-section content-section--light"><div className="site-shell split-section"><div className="section-heading"><p className="eyebrow eyebrow--dark">What support enables</p><h2>Build, deliver, learn, improve.</h2></div><div className="signal-steps"><span>Curriculum development</span><i>→</i><span>Pilot delivery</span><i>→</i><span>Responsible evaluation</span><i>→</i><span>Refinement</span></div></div></section>
      <section className="content-section site-shell"><div className="section-heading"><p className="eyebrow">Trust, earned honestly</p><h2>Founding partners</h2><p>Confirmed partners and supporters will appear here.</p></div><div className="partner-wall" aria-label="Future partner recognition"><div>Future funding partner</div><div>Future research partner</div><div>Future school network</div><div>Future implementation partner</div></div><div className="future-grid future-grid--compact"><FutureModule title="Partner story" description="A future account of why a confirmed partner chose to support this work." /><FutureModule title="Advisory network" description="Recognized advisors will appear only after roles and permission are confirmed." /></div></section>
      <div id="inquiry" className="site-shell"><CtaBanner title="Help turn the first signal into a responsible program." body="Let’s discuss funding, research, implementation, or strategic partnership." primaryLabel="Start a partner conversation" primaryHref="/contact#partner" secondaryLabel="Review our goals" secondaryHref="/impact" /></div>
    </main>
  );
}
