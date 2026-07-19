import Link from "next/link";
import {
  audienceActions,
  primaryNavigation,
  siteMeta,
  utilityNavigation,
} from "../content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__grid">
        <div className="site-footer__brand">
          <p className="site-footer__index">00 / The Thoughtful Feed</p>
          <strong>
            <span className="brand-mark" aria-hidden="true"><span className="brand-orbit" />Ⅱ</span>
            {siteMeta.name}
          </strong>
          <p>{siteMeta.tagline}</p>
        </div>
        <nav className="site-footer__nav" aria-label="Footer">
          <p className="site-footer__index">Explore</p>
          {[...primaryNavigation, ...utilityNavigation].map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="site-footer__actions">
          <p className="site-footer__index">Start here</p>
          {audienceActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <span>{action.label}</span><span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <div className="site-footer__meta">
          <span>Grades 4–12 · Curriculum in development</span>
          <span>No student data collected</span>
        </div>
      </div>
    </footer>
  );
}
