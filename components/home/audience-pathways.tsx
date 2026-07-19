import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { AudienceKey } from "@/content/types";

const pathways = [
  {
    number: "01",
    key: "school" as AudienceKey,
    audience: "School leaders",
    title: "Bring the pilot to your school.",
    body: "Explore a pilot shaped around your grade bands, school context, and student needs.",
    href: "/schools#inquiry",
    action: "For schools",
  },
  {
    number: "02",
    key: "partner" as AudienceKey,
    audience: "Funders and partners",
    title: "Help make the first cohort possible.",
    body: "Support curriculum refinement, educator preparation, access, and evaluation.",
    href: "/partners#inquiry",
    action: "For partners",
  },
  {
    number: "03",
    key: "collaborator" as AudienceKey,
    audience: "Educators and specialists",
    title: "Help build it responsibly.",
    body: "Contribute curriculum, child development, online safety, or research expertise.",
    href: "/contact#collaborate",
    action: "For collaborators",
  },
] as const;

const futureFoundation = [
  { title: "Founding partners and trusted schools", status: "Conversations open" },
  { title: "Curriculum development council", status: "Forming" },
  { title: "Founder, team, and advisors", status: "Coming soon" },
  { title: "Research and evaluation framework", status: "In development" },
] as const;

const primaryPathways = pathways.slice(0, 2);
const collaboratorPathway = pathways[2];

export function AudiencePathways() {
  return (
    <div className="audience-pathways">
      <p className="audience-pathways__definition">
        The Thoughtful Feed is an early-stage curriculum program offering practical
        classroom lessons and facilitated workshops for grades 4–12.
      </p>
      <div className="audience-grid">
        {primaryPathways.map((pathway, index) => (
          <article
            className="audience-item"
            data-audience={pathway.key}
            data-audience-primary
            data-tone={index === 0 ? "yellow" : "coral"}
            key={pathway.audience}
          >
            <span className="rule-index">{pathway.number} / {pathway.audience}</span>
            <h3>{pathway.title}</h3>
            <p>{pathway.body}</p>
            <Link href={pathway.href}>
              {pathway.action} <span aria-hidden="true">↗</span>
            </Link>
          </article>
        ))}
      </div>
      <article
        className="audience-item audience-item--collaborator"
        data-audience={collaboratorPathway.key}
        data-tone="mint"
      >
        <span className="rule-index">
          {collaboratorPathway.number} / {collaboratorPathway.audience}
        </span>
        <h3>{collaboratorPathway.title}</h3>
        <p>{collaboratorPathway.body}</p>
        <Link href={collaboratorPathway.href}>
          {collaboratorPathway.action} <span aria-hidden="true">↗</span>
        </Link>
      </article>
      <div className="status-grid foundation-grid" aria-label="Program foundation status">
        {futureFoundation.map((item, index) => (
          <article className="status-item" key={item.title}>
            <div>
              <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
              <Badge variant="outline">{item.status}</Badge>
            </div>
            <h3>{item.title}</h3>
            <p>Verified details will be published here as this part of the program develops.</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ClosingPathways() {
  return (
    <nav className="closing-pathways" aria-label="Choose how to take part">
      {primaryPathways.map((pathway) => (
        <Link className="closing-pathway" href={pathway.href} key={pathway.key}>
          <span className="rule-index">{pathway.audience}</span>
          <strong>{pathway.action}</strong>
          <span aria-hidden="true">↗</span>
        </Link>
      ))}
    </nav>
  );
}
