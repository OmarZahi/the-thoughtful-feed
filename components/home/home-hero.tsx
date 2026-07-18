import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { homeContent } from "@/content/home";

export function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="site-shell home-hero__grid">
        <div className="home-hero__copy">
          <p className="eyebrow">{homeContent.hero.eyebrow}</p>
          <h1 id="home-title">{homeContent.hero.title}</h1>
          <p className="home-hero__body">{homeContent.hero.body}</p>
          <nav className="action-row" aria-label="Choose your path">
            <Link className={buttonVariants({ size: "lg" })} href="/schools">
              For schools
            </Link>
            <Link className={buttonVariants({ size: "lg" })} href="/partners">
              For partners
            </Link>
          </nav>
        </div>
        <div className="home-hero__stage" data-tone="coral" aria-hidden="true">
          <span className="home-hero__orbit" />
          <span className="home-hero__orbit home-hero__orbit--inner" />
          <span className="home-hero__pause" data-home-signal>
            Ⅱ
          </span>
          <span className="home-hero__stage-label">Three questions / one pause</span>
        </div>
      </div>
    </section>
  );
}
