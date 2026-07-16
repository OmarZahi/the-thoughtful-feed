import { homeContent } from "../../content/home";
import { SignalField } from "./signal-field";

export function AttentionHero() {
  return (
    <section className="attention-hero scene" aria-labelledby="attention-title">
      <SignalField />
      <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
      <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
      <div className="site-shell attention-hero__content">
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
