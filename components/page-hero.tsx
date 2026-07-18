import type { SignalTone } from "@/content/types";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  accent?: string;
  tone: SignalTone;
  mark: string;
};

export function PageHero({ eyebrow, title, body, accent, tone, mark }: PageHeroProps) {
  return (
    <header className="page-intro" data-page-tone={tone}>
      <div className="site-shell page-intro__grid">
        <div className="page-intro__copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-intro__description">{body}</p>
          {accent ? <p className="page-intro__status">{accent}</p> : null}
        </div>
        <div className="page-intro__signal" data-tone={tone} aria-hidden="true">
          <span className="page-intro__mark">{mark}</span>
          <span className="page-intro__orbit" />
        </div>
      </div>
    </header>
  );
}
