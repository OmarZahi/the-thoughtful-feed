import type { SignalTone } from "@/content/types";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  accent?: string;
  tone: SignalTone;
  mark: string;
  markLabel?: string;
};

export function PageHero({ eyebrow, title, body, accent, tone, mark, markLabel }: PageHeroProps) {
  return (
    <header className="page-intro" data-page-tone={tone}>
      <div className="site-shell page-intro__grid">
        <div className="page-intro__copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-intro__description">{body}</p>
          {accent ? <p className="page-intro__status">{accent}</p> : null}
        </div>
        <div className="page-intro__signal" data-tone={tone} aria-hidden={markLabel ? undefined : true}>
          <span className="page-intro__mark" aria-hidden={markLabel ? true : undefined}>{mark}</span>
          <span className="page-intro__orbit" aria-hidden={markLabel ? true : undefined} />
          {markLabel ? <span className="page-intro__mark-label">{markLabel}</span> : null}
        </div>
      </div>
    </header>
  );
}
