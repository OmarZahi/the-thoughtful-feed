import { homeContent } from "../../content/home";

export function AttentionHero() {
  return (
    <section className="attention-hero scene" aria-labelledby="attention-title">
      <div className="site-shell attention-hero__content">
        <span className="neural-entry" aria-hidden="true">
          <i /> Inside the network
        </span>
        <p className="eyebrow">{homeContent.hero.eyebrow}</p>
        <h1 id="attention-title" aria-label={homeContent.hero.title}>
          <span>Your attention</span>
          <em>is yours.</em>
        </h1>
        <p className="attention-hero__body">{homeContent.hero.body}</p>
        <div className="attention-hero__actions">
          <a className="button button--light" href="/curriculum">
            Explore the curriculum <span aria-hidden="true">↗</span>
          </a>
          <a className="button button--signal" href="/schools#inquiry">
            Bring it to your school <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <p className="scroll-cue" aria-hidden="true">
        Scroll to shape the signal <span>↓</span>
      </p>
    </section>
  );
}
