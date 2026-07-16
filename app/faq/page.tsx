import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { PageHero } from "../../components/page-hero";

export const metadata: Metadata = { title: "FAQ · The Thoughtful Feed" };

const faqs = [
  ["Who is the curriculum for?", "The initial framework serves grades 4–12 through age-aware tracks for grades 4–5, 6–8, and 9–12."],
  ["Is the curriculum already in schools?", "Not yet. The program is in an early development stage and is inviting founding pilot schools. Five schools and 500 students are first-year targets, not achieved results."],
  ["What does blended delivery mean?", "Students explore concepts through classroom lessons, practice them in facilitated workshops, reflect personally, and apply them in real situations."],
  ["Does the website collect student data?", "No. The public site does not collect student responses, profiles, progress, or social-media information."],
  ["How can a school get involved?", "School and district leaders can start a conversation about grade bands, priorities, delivery, and readiness for a founding pilot."],
  ["How can funders or partners help?", "Support may include funding, research, implementation connections, curriculum expertise, or strategic collaboration."],
  ["Will there be educator and family resources?", "Yes. The site is prepared for future facilitation materials, family conversation guides, standards alignment, and reports as real content becomes available."],
];

export default function FaqPage() {
  return (
    <main id="main-content" className="inner-page">
      <PageHero eyebrow="FAQ" title="Questions deserve clear answers." body="What is decided, what is still being developed, and how schools and partners can participate." accent="Clear now · Updated as we learn" />
      <section className="content-section site-shell"><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
      <div className="site-shell"><CtaBanner title="Still wondering about something?" body="Tell us what you need to understand and we’ll respond directly." primaryLabel="Ask a question" primaryHref="/contact#collaborate" /></div>
    </main>
  );
}
