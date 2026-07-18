import type { Metadata } from "next";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { PageHero } from "@/components/page-hero";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Contact · The Thoughtful Feed" };

const email = "zahy@sas.upenn.edu";

const pathways = [
  {
    id: "school",
    audience: "For schools",
    title: "Explore a pilot.",
    body: "Tell us your role, school or district, location, relevant grade bands, and what prompted your interest.",
    subject: "School pilot inquiry",
    action: "Email about a school pilot",
  },
  {
    id: "partner",
    audience: "For funders and partners",
    title: "Build the first cohort.",
    body: "Share your organization, area of interest, and how you might support funding, research, implementation, or strategy.",
    subject: "Funding or partnership inquiry",
    action: "Email about partnership",
  },
  {
    id: "collaborate",
    audience: "For collaborators",
    title: "Contribute expertise.",
    body: "Curriculum designers, educators, researchers, advisors, facilitators, and thoughtful collaborators are welcome.",
    subject: "Collaboration inquiry",
    action: "Email about collaborating",
  },
] as const;

const tones = ["yellow", "coral", "mint"] as const;

export default function ContactPage() {
  return (
    <main data-route="contact" id="main-content" tabIndex={-1}>
      <PageHero
        eyebrow="Contact"
        title="Start a focused conversation."
        body="Choose the pathway that fits. Each message goes directly to the founding team while tailored inquiry forms are still in development."
        accent="Mailto pathways active"
        tone="coral"
        mark="↗"
      />
      <section className="section-block">
        <div className="site-shell contact-list">
          {pathways.map((pathway, index) => (
            <article className="contact-item" data-tone={tones[index]} id={pathway.id} key={pathway.id}>
              <span className="rule-index">{String(index + 1).padStart(2, "0")} / {pathway.audience}</span>
              <h2>{pathway.title}</h2>
              <p>{pathway.body}</p>
              <a className={buttonVariants({ variant: "outline" })} href={`mailto:${email}?subject=${encodeURIComponent(pathway.subject)}`}>
                {pathway.action}
                <ArrowUpRightIcon aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>
      <section className="section-block section-block--muted">
        <div className="site-shell split-layout">
          <div>
            <p className="index-label">Before you write</p>
            <h2 className="utility-heading">A little context helps.</h2>
          </div>
          <ul className="rule-list">
            <li><span className="rule-index">01</span><strong>Your role and organization</strong></li>
            <li><span className="rule-index">02</span><strong>The pathway that interests you</strong></li>
            <li><span className="rule-index">03</span><strong>What a useful next conversation would cover</strong></li>
          </ul>
        </div>
      </section>
    </main>
  );
}
