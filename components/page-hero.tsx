type PageHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  accent?: string;
};

export function PageHero({ eyebrow, title, body, accent }: PageHeroProps) {
  return (
    <header className="page-intro">
      <div className="site-shell page-intro__grid">
        <div className="page-intro__copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-intro__description">{body}</p>
        </div>
        {accent ? (
          <dl className="page-intro__meta">
            <div>
              <dt>Status</dt>
              <dd>{accent}</dd>
            </div>
          </dl>
        ) : null}
      </div>
    </header>
  );
}
