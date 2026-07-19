import type { Metadata } from "next";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { SectionHeading } from "@/components/section-heading";
import { SpatialHero } from "@/components/spatial/spatial-hero";
import { buttonVariants } from "@/components/ui/button";
import { spatialScenes } from "@/content/spatial-scenes";

export const metadata: Metadata = { title: "Contact · The Thoughtful Feed" };

const pathways = [
  {
    id: "school-pathway",
    audience: "For schools",
    title: "Explore a pilot.",
    body: "Tell us your role, school or district, location, relevant grade bands, and what prompted your interest.",
    href: "/schools#inquiry",
    action: "Open the school inquiry",
  },
  {
    id: "partner-pathway",
    audience: "For funders and partners",
    title: "Build the first cohort.",
    body: "Share your organization, area of interest, and how you might support funding, research, implementation, or strategy.",
    href: "/partners#inquiry",
    action: "Open the partnership inquiry",
  },
  {
    id: "collaborate-pathway",
    audience: "For collaborators",
    title: "Contribute expertise.",
    body: "Curriculum designers, educators, researchers, advisors, facilitators, and thoughtful collaborators are welcome.",
    href: "#collaborate",
    action: "Introduce yourself",
  },
] as const;

const tones = ["yellow", "coral", "mint"] as const;

export default function ContactPage() {
  return (
    <main data-route="contact" data-spatial-chapter="audience-portals" id="main-content" tabIndex={-1}>
      <SpatialHero
        eyebrow="Contact"
        title="Start a focused conversation."
        body="Choose the pathway that fits. Each form collects only the professional context needed for a focused next conversation."
        status="Professional inquiry pathways"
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
                <a className={buttonVariants({ variant: "outline" })} href={pathway.href}>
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
              <p>Professional inquiries only. Do not submit student names, responses, profiles, account details, or social-media information.</p>
            </div>
            <ul className="rule-list">
              <li><span className="rule-index">01</span><strong>Your role and organization</strong></li>
              <li><span className="rule-index">02</span><strong>The pathway that interests you</strong></li>
              <li><span className="rule-index">03</span><strong>What a useful next conversation would cover</strong></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section-block inquiry-chapter" data-tone="mint" id="collaborate">
        <div className="site-shell inquiry-layout">
          <div className="inquiry-layout__intro">
            <SectionHeading
              index="04 / Introduce yourself"
              title="Bring useful expertise into the work."
              body="Tell us how your experience could support responsible curriculum, research, or implementation."
            />
          </div>
          <InquiryForm kind="collaborator" />
        </div>
      </section>
    </main>
  );
}
