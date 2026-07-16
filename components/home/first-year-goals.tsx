import { homeContent } from "../../content/home";

export function FirstYearGoals() {
  return (
    <section className="first-year" aria-labelledby="first-year-title">
      <div className="first-year__halo" aria-hidden="true" />
      <div className="site-shell first-year__inner">
        <div className="first-year__heading">
          <p className="eyebrow">Start focused. Learn deeply.</p>
          <h2 id="first-year-title">The first signal we want to create.</h2>
          <p>
            This is an early concept, so these are goals—not claimed results. A focused
            pilot gives schools, students, and partners room to learn what works.
          </p>
        </div>
        <div className="first-year__targets">
          {homeContent.targets.map((target, index) => (
            <article key={target.label} className="neural-hub">
              <span className="first-year__status">First-year target</span>
              <strong>{target.value}</strong>
              <h3>{target.label}</h3>
              <p>
                {index === 0
                  ? "A small, diverse cohort for close partnership and useful feedback."
                  : "Students reached through classroom lessons and facilitated workshops."}
              </p>
              <i aria-hidden="true" />
            </article>
          ))}
        </div>
        <a className="first-year__link" href="/impact">
          See the proposed measurement approach <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
