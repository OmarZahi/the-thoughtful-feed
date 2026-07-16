import type { Metadata } from "next";
import { PageHero } from "../../components/page-hero";

export const metadata: Metadata = { title: "Contact · The Thoughtful Feed" };

const email = "zahy@sas.upenn.edu";

export default function ContactPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="Contact" title="Start the right conversation." body="Choose the path that fits. Each message goes directly to the founding team while tailored inquiry forms are being prepared." accent="Usually the best first step is a conversation" />
      <section className="content-section site-shell contact-grid">
        <article id="school" className="contact-card"><span>For schools</span><h2>Explore a pilot.</h2><p>Tell us your role, school or district, location, relevant grade bands, and what prompted your interest.</p><a className="button button--light" href={`mailto:${email}?subject=School pilot inquiry`}>Email about a school pilot ↗</a></article>
        <article id="partner" className="contact-card"><span>For funders & partners</span><h2>Build the first 500.</h2><p>Share your organization, area of interest, and how you might support funding, research, implementation, or strategy.</p><a className="button button--light" href={`mailto:${email}?subject=Funding or partnership inquiry`}>Email about partnership ↗</a></article>
        <article id="collaborate" className="contact-card"><span>For collaborators</span><h2>Contribute expertise.</h2><p>Curriculum designers, educators, researchers, advisors, facilitators, and thoughtful collaborators are welcome.</p><a className="button button--light" href={`mailto:${email}?subject=Collaboration inquiry`}>Email about collaborating ↗</a></article>
      </section>
      <section className="contact-note site-shell"><span className="status-pill">Inquiry forms in development</span><p>These email pathways are active now. Future forms will add structured school and partner fields while preserving privacy and avoiding student data.</p></section>
    </main>
  );
}
