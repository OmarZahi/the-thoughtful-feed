import Link from "next/link";
import { homeContent } from "@/content/home";

const descriptions = [
  "A small initial cohort for close school partnership and useful feedback.",
  "Students reached through classroom lessons and facilitated workshops.",
] as const;

export function FirstYearGoals() {
  return (
    <div className="target-band" data-tone="violet" aria-label="First-year program targets">
      <div className="metric-grid">
        {homeContent.targets.map((target, index) => (
          <article className="metric-item" data-metric key={target.label}>
            <span className="index-label">First-year target</span>
            <strong className="metric-item__number">{target.value}</strong>
            <h3>{target.label}</h3>
            <p>{descriptions[index]}</p>
          </article>
        ))}
      </div>
      <Link className="text-link" href="/impact">
        Read the proposed measurement approach <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
