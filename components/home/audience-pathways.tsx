const pathways = [
  {
    number: "01",
    audience: "School leaders",
    title: "Bring it to a school",
    body: "Explore a pilot shaped around your grade bands, schedule, and student needs.",
    href: "/schools#inquiry",
    action: "Bring it to a school",
  },
  {
    number: "02",
    audience: "Funders + partners",
    title: "Make the first cohort possible",
    body: "Support curriculum refinement, educator preparation, access, and evaluation.",
    href: "/partners#inquiry",
    action: "Fund a pilot",
  },
  {
    number: "03",
    audience: "Educators + specialists",
    title: "Help build it responsibly",
    body: "Contribute curriculum, child development, online safety, or research expertise.",
    href: "/contact#collaborate",
    action: "Explore collaboration",
  },
] as const;

const futureFoundation = [
  {
    title: "Founding partners + trusted schools",
    status: "Conversations open",
  },
  {
    title: "Curriculum development council",
    status: "Forming",
  },
  {
    title: "Founder, team, and advisors",
    status: "Profiles coming",
  },
  {
    title: "Research + evaluation framework",
    status: "In development",
  },
] as const;

export function AudiencePathways() {
  return (
    <section className="audience-pathways" aria-labelledby="pathways-title">
      <div className="site-shell">
        <div className="audience-pathways__heading">
          <p className="eyebrow eyebrow--dark">Choose your way in</p>
          <h2 id="pathways-title">A healthier online life takes all of us.</h2>
        </div>
        <div className="pathway-grid">
          {pathways.map((pathway) => (
            <article
              key={pathway.audience}
              className="pathway-card"
              data-branch={pathway.audience}
            >
              <div className="pathway-card__top">
                <span>{pathway.number}</span>
                <p>{pathway.audience}</p>
              </div>
              <h3>{pathway.title}</h3>
              <p>{pathway.body}</p>
              <a href={pathway.href} aria-label={pathway.action}>
                {pathway.action} <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>

        <div className="future-foundation">
          <div className="future-foundation__intro">
            <p className="eyebrow eyebrow--dark">Built for what comes next</p>
            <h2>Growing the foundation in public.</h2>
            <p>
              These spaces are intentional placeholders. As the program develops,
              verified people, partners, evidence, and stories can replace them.
            </p>
          </div>
          <div className="future-foundation__grid">
            {futureFoundation.map((item, index) => (
              <article key={item.title}>
                <span>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.status}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="home-finale">
          <div>
            <p className="eyebrow">The next signal starts here</p>
            <h2>Help young people choose what happens next.</h2>
          </div>
          <div className="home-finale__actions">
            <a className="button button--light" href="/schools#inquiry">
              Start a school conversation
            </a>
            <a className="button button--signal" href="/partners#inquiry">
              Become a founding partner
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
