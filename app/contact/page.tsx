import type { Metadata } from "next";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { buttonVariants } from "@/components/ui/button";
import { spatialScenes } from "@/content/spatial-scenes";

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
    <main data-route="contact" data-spatial-chapter="audience-portals" id="main-content" tabIndex={-1}>
      <SpatialHero
        eyebrow="Contact"
        title="Start a focused conversation."
        body="Choose the pathway that fits. Each message goes directly to the founding team while tailored inquiry forms are still in development."
        status="Mailto pathways active"
        scene={spatialScenes.contact}
      />
      <section className="section-block audience-portals-chapter">
        <div className="site-shell">
          <div className="audience-portals">
            {pathways.map((pathway, index) => (
              <section className="audience-portal" data-tone={tones[index]} id={pathway.id} key={pathway.id}>
                <span className="rule-index">{String(index + 1).padStart(2, "0")} / {pathway.audience}</span>
                <h2>{pathway.title}</h2>
                <p>{pathway.body}</p>
                <a className={buttonVariants({ variant: "outline" })} href={`mailto:${email}?subject=${encodeURIComponent(pathway.subject)}`}>
                  {pathway.action}
                  <ArrowUpRightIcon aria-hidden="true" />
                </a>
              </section>
            ))}
          </div>

          <div className="audience-portals__preparation">
            <div>
              <p className="index-label">Before you write</p>
              <h2 className="utility-heading">A little context helps.</h2>
              <p>Future forms will add structured school and partner fields while preserving privacy and avoiding student data.</p>
            </div>
            <ul className="rule-list">
              <li><span className="rule-index">01</span><strong>Your role and organization</strong></li>
              <li><span className="rule-index">02</span><strong>The pathway that interests you</strong></li>
              <li><span className="rule-index">03</span><strong>What a useful next conversation would cover</strong></li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
