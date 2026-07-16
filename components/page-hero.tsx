type PageHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  accent?: string;
};

export function PageHero({ eyebrow, title, body, accent }: PageHeroProps) {
  return (
    <header className="page-hero">
      <div className="page-hero__signal" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="site-shell page-hero__content">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{body}</p>
        {accent ? <span className="page-hero__accent">{accent}</span> : null}
      </div>
    </header>
  );
}
