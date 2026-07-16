type CtaBannerProps = {
  title: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
};

export function CtaBanner({
  title,
  body,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}: CtaBannerProps) {
  return (
    <section className="cta-banner">
      <div>
        <p className="eyebrow">Take the next step</p>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <div className="cta-banner__actions">
        <a className="button button--light" href={primaryHref}>
          {primaryLabel} <span aria-hidden="true">↗</span>
        </a>
        {secondaryLabel && secondaryHref ? (
          <a className="button button--ghost" href={secondaryHref}>
            {secondaryLabel}
          </a>
        ) : null}
      </div>
    </section>
  );
}
