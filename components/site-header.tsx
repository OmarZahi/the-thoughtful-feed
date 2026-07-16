import Link from "next/link";
import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="site-shell site-header__inner">
        <Link className="brand" href="/" aria-label={`${siteMeta.name} home`}>
          <span className="brand__mark" aria-hidden="true">
            <i />
          </span>
          <span>{siteMeta.name}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary">
          {primaryNavigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <details className="mobile-menu">
          <summary>Menu</summary>
          <nav aria-label="Mobile">
            {primaryNavigation.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </details>
        <a className="button button--signal header-action" href={audienceActions[0].href}>
          {audienceActions[0].label}
        </a>
      </div>
    </header>
  );
}
