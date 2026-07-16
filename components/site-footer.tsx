import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__grid">
        <div className="site-footer__brand">
          <strong>{siteMeta.name}</strong>
          <p>{siteMeta.tagline}</p>
        </div>
        <nav aria-label="Footer">
          {primaryNavigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="site-footer__actions">
          {audienceActions.map((action) => (
            <a key={action.href} href={action.href}>
              {action.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
