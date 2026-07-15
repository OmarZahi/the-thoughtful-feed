# The Thoughtful Feed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a future-ready, eight-route website for The Thoughtful Feed with a scroll-driven home experience, interactive curriculum content, durable school and partner inquiries, and an accessible responsive design.

**Architecture:** Use the Sites vinext starter as a multi-route React/Next application deployed as a Cloudflare Worker. Keep editorial content in typed modules, isolate client interactions in focused components, store inquiries in D1 behind a repository interface, and deliver notifications through a Resend adapter after storage succeeds.

**Tech Stack:** Node.js `>=22.13.0`, vinext `0.0.50`, Next `16.2.6`, React `19.2.6`, TypeScript `5.9.3`, Tailwind CSS `4.2.1`, Drizzle ORM `0.45.2`, Cloudflare D1, Resend `6.17.2`, Vitest `4.1.10`, Testing Library, and jsdom.

## Global Constraints

- Working name: **The Thoughtful Feed**.
- Tagline: **Helping young people live well online.**
- Initial public goal: **five pilot schools and 500 students**; always label these as targets, never achieved results.
- Initial curriculum range: **grades 4–12**, divided into grades 4–5, 6–8, and 9–12.
- Every major page must route visitors toward either bringing the curriculum to a school or funding/partnering with the first 500-student cohort.
- Public routes: `/`, `/curriculum`, `/schools`, `/partners`, `/impact`, `/about`, `/faq`, and `/contact`.
- Inquiry notifications go to `zahy@sas.upenn.edu` after the record is saved durably.
- Do not collect student data or visitor IP addresses.
- Do not add accounts, payments, uploads, curriculum downloads, a CMS, multilingual content, or an empty public Resources section.
- Preserve anonymous public access; no sign-in is required.
- Use the starter's `sites()` Vite plugin and Cloudflare Worker-compatible ESM output.
- Avoid model-authored SVG illustrations. Use typography, CSS shapes, icons, and purposeful raster imagery.
- Every interaction must work by keyboard and have a complete `prefers-reduced-motion` presentation.
- Social and search metadata must be site-specific; remove all starter preview metadata and assets.

---

## File Structure

### Application shell and shared presentation

- `app/layout.tsx` — root fonts, metadata, header, footer, and page shell.
- `app/globals.css` — design tokens, global typography, focus behavior, motion primitives, and responsive foundations.
- `components/site-header.tsx` — desktop/mobile navigation and primary school call to action.
- `components/site-footer.tsx` — institutional footer and audience pathways.
- `components/page-hero.tsx` — shared inner-page hero.
- `components/cta-banner.tsx` — reusable dual school/partner close.

### Editorial content

- `content/types.ts` — shared content interfaces.
- `content/site.ts` — brand, navigation, routes, and global calls to action.
- `content/curriculum.ts` — grade bands, capabilities, blended cycle, and sample lesson.
- `content/pages.ts` — schools, partners, impact, and about content.
- `content/faqs.ts` — categorized FAQ entries.

### Public routes

- `app/page.tsx` — interactive home page composition.
- `app/curriculum/page.tsx` — curriculum framework.
- `app/schools/page.tsx` — pilot-school pathway.
- `app/partners/page.tsx` — funder/partner pathway.
- `app/impact/page.tsx` — target and evaluation foundation.
- `app/about/page.tsx` — institutional mission and origin.
- `app/faq/page.tsx` — complete FAQ.
- `app/contact/page.tsx` — inquiry-path chooser and general collaboration content.

### Interactive components

- `lib/interactions/feed-phase.ts` — pure scroll-progress-to-phase mapping.
- `lib/interactions/lesson.ts` — pure lesson feedback mapping.
- `components/home/transforming-feed.tsx` — sticky three-stage feed story.
- `components/home/lesson-scenario.tsx` — interactive decision example.
- `components/curriculum/grade-band-explorer.tsx` — grade-band tabs and content.
- `components/schools/pilot-timeline.tsx` — staged implementation timeline.
- `components/partners/first-500-model.tsx` — program-activity impact explorer.

### Inquiry system

- `lib/inquiries/types.ts` — request, normalized record, status, and error contracts.
- `lib/inquiries/validation.ts` — shared normalization and server validation.
- `lib/inquiries/repository.ts` — D1 persistence and throttling interface.
- `lib/inquiries/notify.ts` — Resend notification adapter.
- `lib/inquiries/handler.ts` — dependency-injected submission workflow.
- `components/forms/inquiry-form.tsx` — school and partner client form.
- `app/api/inquiries/route.ts` — production route composition.
- `db/schema.ts` — Drizzle inquiry table and notification status.
- `drizzle/0000_initial_inquiries.sql` — generated inquiry-table migration.
- `.openai/hosting.json` — logical `DB` binding.

### Validation and metadata

- `vitest.config.ts` — jsdom component/unit test configuration.
- `tests/setup.ts` — Testing Library matchers and cleanup.
- `tests/site-shell.test.tsx` — shared navigation/footer contract.
- `tests/home-interactions.test.tsx` — feed-phase and lesson behavior.
- `tests/curriculum.test.tsx` — curriculum content and explorer behavior.
- `tests/pathways.test.tsx` — schools and partner interactions.
- `tests/inquiry-validation.test.ts` — normalization and field errors.
- `tests/inquiry-handler.test.ts` — persistence, throttle, and notification ordering.
- `tests/inquiry-form.test.tsx` — form client behavior.
- `tests/rendered-html.test.mjs` — built-worker route, metadata, and no-starter assertions.
- `public/og.png` — generated social-sharing image.

---

### Task 1: Bootstrap the Sites Project and Shared Shell

**Files:**
- Create through Sites initializer: starter project files.
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `tests/site-shell.test.tsx`
- Create: `content/types.ts`
- Create: `content/site.ts`
- Create: `components/site-header.tsx`
- Create: `components/site-footer.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `package.json`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `SiteHeader()`, `SiteFooter()`, `siteMeta`, `primaryNavigation`, `audienceActions`, and the global design-token contract used by all later tasks.
- Consumes: the approved design specification only.

- [ ] **Step 1: Preserve the approved docs while making the initializer's target temporarily empty**

Run from the repository root:

```bash
mkdir -p /tmp/thoughtful-feed-bootstrap-backup
mv docs /tmp/thoughtful-feed-bootstrap-backup/docs
mv .gitignore /tmp/thoughtful-feed-bootstrap-backup/design.gitignore
```

If `.superpowers` exists in this execution checkout, move it too:

```bash
mv .superpowers /tmp/thoughtful-feed-bootstrap-backup/.superpowers
```

Expected: only `.git` remains at the project root.

- [ ] **Step 2: Initialize once, retain installation until it completes, start the preview, and restore the docs**

Run:

```bash
bash /Users/omarzahy/.codex/plugins/cache/openai-bundled/sites/0.1.27/scripts/init-site.sh "$PWD"
npm run dev
```

Keep the development process alive. Open the exact Local URL printed by the server once in Codex. In a second shell, restore the documentation:

```bash
mv /tmp/thoughtful-feed-bootstrap-backup/docs ./docs
```

If the visual-companion directory was moved, restore it:

```bash
mv /tmp/thoughtful-feed-bootstrap-backup/.superpowers ./.superpowers
```

Expected: the starter loading view is visible, the lockfile remains npm-based, and the approved design documents are back under `docs/`.

- [ ] **Step 3: Add the test stack and lock exact compatible versions**

Run:

```bash
npm install --save-dev vitest@4.1.10 jsdom@29.1.1 @testing-library/react@16.3.2 @testing-library/dom@10.4.1 @testing-library/jest-dom@6.9.1
```

Update `package.json` scripts to:

```json
{
  "scripts": {
    "dev": "WRANGLER_LOG_PATH=.wrangler/wrangler.log vinext dev",
    "build": "WRANGLER_LOG_PATH=.wrangler/wrangler.log vinext build",
    "start": "WRANGLER_LOG_PATH=.wrangler/wrangler.log vinext start",
    "test:unit": "vitest run",
    "test:rendered": "npm run build && node --test tests/rendered-html.test.mjs",
    "test": "npm run test:unit && npm run test:rendered",
    "lint": "eslint . --ignore-pattern dist --ignore-pattern .next",
    "db:generate": "drizzle-kit generate"
  }
}
```

Create `vitest.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    clearMocks: true,
  },
});
```

Create `tests/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());
```

- [ ] **Step 4: Write the failing shared-shell test**

Create `tests/site-shell.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";

describe("site shell", () => {
  it("links every public route and both primary audience paths", () => {
    render(<><SiteHeader /><SiteFooter /></>);
    for (const name of ["Curriculum", "For schools", "Funders & partners", "Impact", "About", "FAQ"]) {
      expect(screen.getAllByRole("link", { name }).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole("link", { name: "Bring it to your school" })).toHaveAttribute("href", "/schools#inquiry");
    expect(screen.getByRole("link", { name: "Fund the first 500" })).toHaveAttribute("href", "/partners#inquiry");
  });
});
```

- [ ] **Step 5: Run the test and confirm the missing modules fail**

Run:

```bash
npm run test:unit -- tests/site-shell.test.tsx
```

Expected: FAIL because `components/site-header` and `components/site-footer` do not exist.

- [ ] **Step 6: Implement the typed site content**

Create `content/types.ts`:

```ts
export type NavigationItem = { label: string; href: string };
export type AudienceAction = {
  label: string;
  href: string;
  audience: "school" | "partner";
};
```

Create `content/site.ts`:

```ts
import type { AudienceAction, NavigationItem } from "./types";

export const siteMeta = {
  name: "The Thoughtful Feed",
  tagline: "Helping young people live well online.",
  description: "A grades 4–12 curriculum helping young people build healthy digital habits, judgment, safety, and media literacy.",
} as const;

export const primaryNavigation: NavigationItem[] = [
  { label: "Curriculum", href: "/curriculum" },
  { label: "For schools", href: "/schools" },
  { label: "Funders & partners", href: "/partners" },
  { label: "Impact", href: "/impact" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
];

export const audienceActions: AudienceAction[] = [
  { label: "Bring it to your school", href: "/schools#inquiry", audience: "school" },
  { label: "Fund the first 500", href: "/partners#inquiry", audience: "partner" },
];
```

- [ ] **Step 7: Implement the header and footer**

Create `components/site-header.tsx`:

```tsx
import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteHeader() {
  return (
    <header className="border-b-2 border-ink bg-cream">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-shell flex min-h-20 items-center justify-between gap-6">
        <a href="/" className="flex items-center gap-3 font-black tracking-[-0.04em]">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border-2 border-ink bg-sun shadow-brutal">T</span>
          <span>{siteMeta.name}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-bold lg:flex">
          {primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <a className="button button-primary" href={audienceActions[0].href}>{audienceActions[0].label}</a>
      </div>
    </header>
  );
}
```

Create `components/site-footer.tsx`:

```tsx
import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteFooter() {
  return (
    <footer className="bg-ink py-12 text-white">
      <div className="site-shell grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div><p className="text-xl font-black">{siteMeta.name}</p><p className="mt-2 text-white/70">{siteMeta.tagline}</p></div>
        <nav aria-label="Footer" className="grid gap-2">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
        <div className="grid content-start gap-3">{audienceActions.map((action) => <a key={action.href} href={action.href}>{action.label}</a>)}</div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 8: Replace the starter root metadata and establish the global visual tokens**

Replace `app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { siteMeta } from "../content/site";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const serif = Newsreader({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: { default: siteMeta.name, template: `%s · ${siteMeta.name}` },
  description: siteMeta.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${sans.variable} ${serif.variable}`}><SiteHeader />{children}<SiteFooter /></body></html>;
}
```

Replace `app/globals.css` with:

```css
@import "tailwindcss";

:root { --cream:#fbf7ed; --paper:#fffdf8; --ink:#17152d; --violet:#6b4dff; --violet-dark:#4d35d5; --coral:#ff6e52; --sun:#ffd866; --mint:#c9f5b5; --sky:#cfeeff; }
@theme inline {
  --color-cream:var(--cream); --color-paper:var(--paper); --color-ink:var(--ink); --color-violet:var(--violet); --color-violet-dark:var(--violet-dark); --color-coral:var(--coral); --color-sun:var(--sun); --color-mint:var(--mint); --color-sky:var(--sky);
  --font-sans:var(--font-sans); --font-serif:var(--font-serif);
  --shadow-brutal:4px 4px 0 var(--ink);
}
* { box-sizing:border-box; }
html { scroll-behavior:smooth; }
body { margin:0; background:var(--cream); color:var(--ink); font-family:var(--font-sans),sans-serif; }
a,button,input,select,textarea { outline-offset:4px; }
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible { outline:3px solid var(--violet); }
.site-shell { width:min(1380px,calc(100% - 2.25rem)); margin-inline:auto; }
.button { display:inline-flex; min-height:3rem; align-items:center; justify-content:center; border:2px solid var(--ink); border-radius:999px; padding:.7rem 1.25rem; font-weight:900; box-shadow:4px 4px 0 var(--ink); transition:transform .2s ease,box-shadow .2s ease; }
.button:hover { transform:translate(2px,2px); box-shadow:2px 2px 0 var(--ink); }
.button-primary { background:var(--violet); color:white; }
.editorial { font-family:var(--font-serif),serif; font-style:italic; font-weight:500; }
.skip-link { position:absolute; left:1rem; top:-5rem; z-index:100; background:white; padding:.75rem 1rem; }
.skip-link:focus { top:1rem; }
@media (prefers-reduced-motion:reduce) { html { scroll-behavior:auto; } *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
```

Append `.superpowers/` to the starter `.gitignore` using `apply_patch`. Keep all starter ignore entries.

- [ ] **Step 9: Run the shell test and commit**

Run:

```bash
npm run test:unit -- tests/site-shell.test.tsx
```

Expected: PASS.

Commit:

```bash
git add .gitignore package.json package-lock.json vitest.config.ts tests/setup.ts tests/site-shell.test.tsx content components app/layout.tsx app/globals.css docs
git commit -m "feat: establish thoughtful feed site foundation"
```

---

### Task 2: Build the Interactive Home Experience

**Files:**
- Create: `lib/interactions/feed-phase.ts`
- Create: `lib/interactions/lesson.ts`
- Create: `components/home/transforming-feed.tsx`
- Create: `components/home/lesson-scenario.tsx`
- Create: `components/cta-banner.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Create: `tests/home-interactions.test.tsx`
- Delete with `apply_patch`: `app/_sites-preview/SkeletonPreview.tsx`
- Delete with `apply_patch`: `app/_sites-preview/preview.css`
- Modify: `package.json` and `package-lock.json` to remove `react-loading-skeleton`

**Interfaces:**
- Consumes: `audienceActions`, global color/font tokens, and `getFeedPhase(progress)`.
- Produces: `TransformingFeed`, `LessonScenario`, `CtaBanner`, `getFeedPhase`, and `getLessonFeedback` for page composition and tests.

- [ ] **Step 1: Write failing model and component tests**

Create `tests/home-interactions.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getFeedPhase } from "../lib/interactions/feed-phase";
import { LessonScenario } from "../components/home/lesson-scenario";

describe("home interactions", () => {
  it("maps scroll progress to notice, pause, and choose", () => {
    expect(getFeedPhase(0)).toBe("notice");
    expect(getFeedPhase(0.5)).toBe("pause");
    expect(getFeedPhase(1)).toBe("choose");
  });

  it("explains why pausing protects the people involved", () => {
    render(<LessonScenario />);
    fireEvent.click(screen.getByRole("button", { name: "Pause, check consent, and don’t amplify it" }));
    expect(screen.getByRole("status")).toHaveTextContent("That pause protects everyone involved");
  });
});
```

- [ ] **Step 2: Run the test and verify missing modules fail**

Run `npm run test:unit -- tests/home-interactions.test.tsx`.

Expected: FAIL because the interaction modules do not exist.

- [ ] **Step 3: Implement the pure interaction models**

Create `lib/interactions/feed-phase.ts`:

```ts
export type FeedPhase = "notice" | "pause" | "choose";
export function getFeedPhase(progress: number): FeedPhase {
  const safe = Math.max(0, Math.min(1, progress));
  if (safe < 1 / 3) return "notice";
  if (safe < 2 / 3) return "pause";
  return "choose";
}
```

Create `lib/interactions/lesson.ts`:

```ts
export type LessonChoice = "repost" | "pause";
export function getLessonFeedback(choice: LessonChoice) {
  return choice === "pause"
    ? { tone: "positive" as const, title: "That pause protects everyone involved.", body: "You checked consent, reduced harm, and made a choice instead of reacting to pressure." }
    : { tone: "reflect" as const, title: "Speed is part of the pressure.", body: "Urgency is a useful signal to pause, check context, and choose intentionally." };
}
```

- [ ] **Step 4: Implement the lesson scenario**

Create `components/home/lesson-scenario.tsx`:

```tsx
"use client";
import { useState } from "react";
import { getLessonFeedback, type LessonChoice } from "../../lib/interactions/lesson";

export function LessonScenario() {
  const [choice, setChoice] = useState<LessonChoice | null>(null);
  const feedback = choice ? getLessonFeedback(choice) : null;
  return (
    <section aria-labelledby="lesson-heading" className="bg-ink py-24 text-white">
      <div className="site-shell grid gap-12 lg:grid-cols-2 lg:items-center">
        <div><p className="font-black uppercase tracking-[.16em] text-coral">Try a 30-second lesson</p><h2 id="lesson-heading" className="mt-4 text-5xl font-black tracking-[-.055em]">Practice the <span className="editorial text-sun">pause</span> before the pressure.</h2><p className="mt-5 text-lg text-white/75">Students rehearse judgment before the moment arrives in real life.</p></div>
        <div className="rounded-[2rem] border-2 border-white bg-paper p-7 text-ink shadow-[14px_16px_0_var(--coral)]">
          <p className="text-sm font-black uppercase tracking-[.12em] text-violet">A group-chat scenario</p>
          <p className="mt-4 font-serif text-3xl">A friend shares an embarrassing photo and says, “Repost before they delete it.” What do you do first?</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button className="rounded-2xl border-2 border-ink p-4 text-left font-bold" onClick={() => setChoice("repost")}>Repost it before it disappears</button>
            <button className="rounded-2xl border-2 border-ink p-4 text-left font-bold" onClick={() => setChoice("pause")}>Pause, check consent, and don’t amplify it</button>
          </div>
          <div role="status" aria-live="polite" className="mt-5 min-h-24 rounded-2xl bg-mint p-5"><strong>{feedback?.title ?? "Choose a response"}</strong><p className="mt-1 text-sm">{feedback?.body ?? "See how a workshop turns an online moment into practical judgment."}</p></div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Implement the scroll-driven feed**

Create `components/home/transforming-feed.tsx`:

```tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { getFeedPhase, type FeedPhase } from "../../lib/interactions/feed-phase";

const copy: Record<FeedPhase, { label: string; title: string; body: string }> = {
  notice: { label: "01 · Notice", title: "Notice what’s pulling your attention.", body: "Recognize urgency, emotional triggers, and the mechanics designed to keep you scrolling." },
  pause: { label: "02 · Pause", title: "Create a moment to pause.", body: "Name the feeling, check the context, and make space for an intentional response." },
  choose: { label: "03 · Choose", title: "Turn the feed back into a choice.", body: "Healthier habits grow through judgment, confidence, and repeated practice." },
};

export function TransformingFeed() {
  const section = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<FeedPhase>("notice");
  useEffect(() => {
    const update = () => {
      const node = section.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const distance = Math.max(1, node.offsetHeight - window.innerHeight);
      setPhase(getFeedPhase(-rect.top / distance));
    };
    update(); window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const current = copy[phase];
  return (
    <section ref={section} className="feed-story relative min-h-[280vh]" aria-labelledby="feed-story-heading">
      <div className="sticky top-0 flex min-h-screen items-center overflow-hidden py-16">
        <div className="site-shell grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div><p className="font-black uppercase tracking-[.16em] text-violet">The feed can become a classroom</p><p className="mt-5 text-sm font-black">{current.label}</p><h2 id="feed-story-heading" className="mt-3 text-5xl font-black tracking-[-.06em]">{current.title}</h2><p className="mt-5 max-w-xl text-lg text-ink/70">{current.body}</p><ol className="reduced-feed-copy mt-8 gap-4">{Object.values(copy).map((item) => <li key={item.label} className="rounded-2xl border-2 border-ink bg-paper p-4"><strong>{item.label} · {item.title}</strong><p className="mt-2 text-sm">{item.body}</p></li>)}</ol></div>
          <div data-phase={phase} className="feed-canvas rounded-[2.5rem] border-[3px] border-ink bg-paper p-6 shadow-[20px_22px_0_var(--ink)]">
            <div className="flex items-center justify-between border-b-2 border-ink pb-4 font-black"><span>The feed</span><span>{current.label}</span></div>
            <article className="feed-post mt-5 rounded-3xl border-2 border-ink bg-white p-5"><strong>trend.daily · 2m</strong><p className="mt-3">Everyone is talking about this. Are you already behind?</p><div className="mt-4 grid min-h-32 place-items-center rounded-2xl border-2 border-ink bg-sky font-serif text-3xl italic">Pause. Notice. Choose.</div></article>
            <article className="feed-post mt-4 rounded-3xl border-2 border-ink bg-white p-5"><strong>you · now</strong><p className="mt-3">My attention is mine. I can pause before I choose.</p></article>
          </div>
        </div>
      </div>
    </section>
  );
}
```

Append to `app/globals.css`:

```css
.feed-canvas[data-phase="notice"] { background:var(--paper); transform:rotate(1.5deg); }
.feed-canvas[data-phase="pause"] { background:var(--sky); transform:rotate(0deg) scale(.98); }
.feed-canvas[data-phase="choose"] { background:var(--mint); transform:rotate(-1deg); }
.feed-canvas,.feed-post { transition:background .55s ease,transform .55s ease,opacity .55s ease; }
.feed-canvas[data-phase="pause"] .feed-post:first-of-type { opacity:.55; transform:translateY(-.5rem); }
.feed-canvas[data-phase="choose"] .feed-post:first-of-type { opacity:.3; transform:scale(.94); }
.reduced-feed-copy { display:none; }
@media (max-width:1023px) { .feed-story { min-height:auto; } .feed-story > div { position:relative; min-height:auto; } }
@media (prefers-reduced-motion:reduce) { .feed-story { min-height:auto; } .feed-story > div { position:relative; min-height:auto; } .reduced-feed-copy { display:grid; } }
```

- [ ] **Step 6: Compose the home page and reusable close**

Create `components/cta-banner.tsx`:

```tsx
import { audienceActions } from "../content/site";
export function CtaBanner() { return <section className="border-y-2 border-ink bg-coral py-16"><div className="site-shell flex flex-col justify-between gap-8 lg:flex-row lg:items-center"><div><h2 className="text-4xl font-black tracking-[-.05em]">Help build the first thoughtful feed.</h2><p className="mt-2">Five schools. Five hundred students. One responsible starting point.</p></div><div className="flex flex-wrap gap-3">{audienceActions.map((action) => <a key={action.href} className={`button ${action.audience === "school" ? "button-primary" : "bg-paper"}`} href={action.href}>{action.label}</a>)}</div></div></section>; }
```

Replace `app/page.tsx` with:

```tsx
import type { Metadata } from "next";
import { CtaBanner } from "../components/cta-banner";
import { LessonScenario } from "../components/home/lesson-scenario";
import { TransformingFeed } from "../components/home/transforming-feed";
import { audienceActions } from "../content/site";

export const metadata: Metadata = { title: "Healthy social-media education for grades 4–12", description: "Classroom lessons and workshops helping students build healthier digital habits and stronger judgment." };

export default function Home() {
  return <main id="main-content"><section className="site-shell grid min-h-[78vh] items-center gap-12 py-20 lg:grid-cols-[1.05fr_.95fr]"><div><p className="font-black uppercase tracking-[.16em] text-coral">Helping young people live well online</p><h1 className="mt-5 text-6xl font-black leading-[.9] tracking-[-.075em] md:text-8xl">Don’t just warn them about the feed. <span className="editorial text-violet">Teach them to shape it.</span></h1><p className="mt-7 max-w-2xl text-xl text-ink/70">A blended curriculum of classroom lessons and human-led workshops for grades 4–12.</p><div className="mt-8 flex flex-wrap gap-3">{audienceActions.map((action) => <a key={action.href} className={`button ${action.audience === "school" ? "button-primary" : "bg-paper"}`} href={action.href}>{action.label}</a>)}</div></div><div aria-hidden="true" className="grid min-h-96 place-items-center rounded-[48%] border-[3px] border-ink bg-sun shadow-[18px_20px_0_var(--ink)]"><div className="w-2/3 rotate-3 rounded-[2rem] border-[3px] border-ink bg-paper p-7"><p className="font-black">Your feed</p><p className="mt-14 font-serif text-4xl italic">Pause.<br />Notice.<br />Choose.</p></div></div></section><TransformingFeed /><LessonScenario /><section className="site-shell py-24"><p className="font-black uppercase tracking-[.16em] text-violet">The founding year</p><div className="mt-8 grid gap-5 md:grid-cols-3">{[["500","students"],["5","pilot schools"],["4","skills for life online"]].map(([value,label],index) => <article key={label} className={`rounded-[2rem] border-[3px] border-ink p-8 ${["bg-sun","bg-mint","bg-sky"][index]}`}><strong className="text-7xl tracking-[-.07em]">{value}</strong><h2 className="mt-8 font-serif text-3xl">{label}</h2><p className="mt-3">A public target for the first cohort—not a completed result.</p></article>)}</div></section><CtaBanner /></main>;
}
```

- [ ] **Step 7: Remove the disposable starter preview, verify, and commit**

Use `apply_patch` to delete both files under `app/_sites-preview/`, remove their imports, run `npm uninstall react-loading-skeleton`, and confirm `package-lock.json` changes.

Run:

```bash
npm run test:unit -- tests/home-interactions.test.tsx
npm run build
```

Expected: both commands PASS; the home page contains no `codex-preview` metadata or starter skeleton.

Commit:

```bash
git add app components content lib tests package.json package-lock.json
git commit -m "feat: build interactive home experience"
```

---

### Task 3: Build the Curriculum Framework and Grade-Band Explorer

**Files:**
- Create: `content/curriculum.ts`
- Create: `components/page-hero.tsx`
- Create: `components/curriculum/grade-band-explorer.tsx`
- Create: `app/curriculum/page.tsx`
- Create: `tests/curriculum.test.tsx`

**Interfaces:**
- Consumes: global shell, `CtaBanner`, and design tokens.
- Produces: `GradeBand`, `gradeBands`, `capabilities`, `learningCycle`, `GradeBandExplorer`, and `PageHero`.

- [ ] **Step 1: Write the failing curriculum test**

Create `tests/curriculum.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GradeBandExplorer } from "../components/curriculum/grade-band-explorer";
import { capabilities, gradeBands } from "../content/curriculum";

describe("curriculum", () => {
  it("defines three age-aware tracks and four shared capabilities", () => {
    expect(gradeBands.map((band) => band.range)).toEqual(["Grades 4–5", "Grades 6–8", "Grades 9–12"]);
    expect(capabilities).toHaveLength(4);
  });

  it("changes the visible topics when a grade band is selected", () => {
    render(<GradeBandExplorer />);
    fireEvent.click(screen.getByRole("tab", { name: "Grades 9–12" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Persuasive design");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Intentional technology use");
  });
});
```

- [ ] **Step 2: Run the test and verify missing modules fail**

Run `npm run test:unit -- tests/curriculum.test.tsx`.

Expected: FAIL because the curriculum modules do not exist.

- [ ] **Step 3: Implement the curriculum content contract**

Create `content/curriculum.ts`:

```ts
export type GradeBand = {
  id: "foundations" | "navigation" | "agency";
  range: string;
  title: string;
  promise: string;
  topics: string[];
  example: string;
};

export const gradeBands: GradeBand[] = [
  { id: "foundations", range: "Grades 4–5", title: "Foundations", promise: "Build language for attention, feelings, privacy, kindness, and asking for help.", topics: ["Emotions and attention", "Privacy basics", "Online kindness", "Healthy routines", "Trusted-adult support"], example: "Notice how a post changes your mood, then name one person you can ask for help." },
  { id: "navigation", range: "Grades 6–8", title: "Navigation", promise: "Practice judgment in the social situations students are beginning to manage independently.", topics: ["Peer pressure and group chats", "Identity and belonging", "Algorithms and influence", "Misinformation", "Boundaries and online conflict"], example: "Pause before amplifying a screenshot and check consent, context, and potential harm." },
  { id: "agency", range: "Grades 9–12", title: "Agency", promise: "Strengthen self-direction, civic media literacy, and intentional technology use.", topics: ["Persuasive design", "Digital reputation", "Civic media literacy", "Online relationships", "Self-regulation", "Intentional technology use"], example: "Audit a feed for persuasion patterns and redesign one habit around a personal priority." },
];

export const capabilities = [
  { title: "Healthy digital habits", body: "Recognize patterns and build sustainable boundaries around attention and time." },
  { title: "Digital judgment", body: "Pause, assess context, and make intentional choices before acting or sharing." },
  { title: "Online safety and well-being", body: "Protect privacy, recognize risk, and know when and how to seek support." },
  { title: "Media and algorithmic literacy", body: "Understand persuasion, misinformation, influence, and algorithmic feeds." },
] as const;

export const learningCycle = ["Explore in class", "Practice in a workshop", "Reflect personally", "Apply in real life"] as const;
```

- [ ] **Step 4: Implement the shared page hero and grade-band explorer**

Create `components/page-hero.tsx`:

```tsx
export function PageHero({ eyebrow, title, emphasis, body }: { eyebrow: string; title: string; emphasis: string; body: string }) {
  return <header className="border-b-2 border-ink bg-paper py-20"><div className="site-shell"><p className="font-black uppercase tracking-[.16em] text-coral">{eyebrow}</p><h1 className="mt-5 max-w-5xl text-6xl font-black leading-[.93] tracking-[-.065em] md:text-8xl">{title} <span className="editorial text-violet">{emphasis}</span></h1><p className="mt-7 max-w-3xl text-xl text-ink/70">{body}</p></div></header>;
}
```

Create `components/curriculum/grade-band-explorer.tsx`:

```tsx
"use client";
import { useId, useState } from "react";
import { gradeBands } from "../../content/curriculum";

export function GradeBandExplorer() {
  const [active, setActive] = useState(gradeBands[0].id);
  const baseId = useId();
  const band = gradeBands.find((item) => item.id === active) ?? gradeBands[0];
  return <section aria-labelledby={`${baseId}-heading`} className="site-shell py-24"><p className="font-black uppercase tracking-[.16em] text-violet">Age-aware by design</p><h2 id={`${baseId}-heading`} className="mt-4 text-5xl font-black tracking-[-.055em]">One framework. Three stages of growing agency.</h2><div role="tablist" aria-label="Grade bands" className="mt-8 flex flex-wrap gap-3">{gradeBands.map((item) => <button key={item.id} id={`${baseId}-${item.id}-tab`} role="tab" aria-selected={item.id === active} aria-controls={`${baseId}-panel`} className={`button ${item.id === active ? "button-primary" : "bg-paper"}`} onClick={() => setActive(item.id)}>{item.range}</button>)}</div><article id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${band.id}-tab`} className="mt-8 grid gap-8 rounded-[2.5rem] border-[3px] border-ink bg-sun p-8 shadow-[16px_18px_0_var(--ink)] lg:grid-cols-[.8fr_1.2fr]"><div><p className="text-sm font-black uppercase tracking-[.14em]">{band.range}</p><h3 className="mt-3 font-serif text-5xl">{band.title}</h3><p className="mt-5 text-lg">{band.promise}</p></div><div><ul className="grid gap-3 sm:grid-cols-2">{band.topics.map((topic) => <li key={topic} className="rounded-2xl border-2 border-ink bg-paper p-4 font-bold">{topic}</li>)}</ul><p className="mt-5 rounded-2xl bg-ink p-5 text-white"><strong>Illustrative practice:</strong> {band.example}</p></div></article></section>;
}
```

- [ ] **Step 5: Compose the curriculum route**

Create `app/curriculum/page.tsx`:

```tsx
import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { GradeBandExplorer } from "../../components/curriculum/grade-band-explorer";
import { PageHero } from "../../components/page-hero";
import { capabilities, learningCycle } from "../../content/curriculum";

export const metadata: Metadata = { title: "Curriculum", description: "Explore The Thoughtful Feed curriculum for grades 4–12, its four capabilities, and blended learning cycle." };

export default function CurriculumPage() {
  return <main id="main-content"><PageHero eyebrow="Curriculum · Grades 4–12" title="Skills for life online, taught through" emphasis="practice." body="An evolving blended framework of classroom learning, facilitated workshops, reflection, and real-life application." /><GradeBandExplorer /><section className="bg-ink py-24 text-white"><div className="site-shell"><h2 className="text-5xl font-black tracking-[-.055em]">Four capabilities that grow together.</h2><div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{capabilities.map((item,index) => <article key={item.title} className="rounded-3xl border-2 border-white p-6"><p className="text-sun">0{index + 1}</p><h3 className="mt-8 font-serif text-2xl">{item.title}</h3><p className="mt-3 text-white/70">{item.body}</p></article>)}</div></div></section><section className="site-shell py-24"><h2 className="text-5xl font-black tracking-[-.055em]">A repeatable blended learning cycle.</h2><ol className="mt-9 grid gap-4 md:grid-cols-4">{learningCycle.map((step,index) => <li key={step} className="rounded-3xl border-[3px] border-ink bg-sky p-6"><span className="font-black">0{index + 1}</span><p className="mt-16 font-serif text-2xl">{step}</p></li>)}</ol><p className="mt-8 max-w-3xl text-ink/65">This is an early-stage framework. It does not yet claim validated efficacy, formal standards alignment, or completed school adoption.</p></section><CtaBanner /></main>;
}
```

- [ ] **Step 6: Verify and commit**

Run:

```bash
npm run test:unit -- tests/curriculum.test.tsx
npm run build
```

Expected: PASS; `/curriculum` builds with three keyboard-selectable tabs and honest early-stage language.

Commit:

```bash
git add app/curriculum components/curriculum components/page-hero.tsx content/curriculum.ts tests/curriculum.test.tsx
git commit -m "feat: add curriculum framework and grade explorer"
```

---

### Task 4: Build the School and Partner Pathways

**Files:**
- Create: `content/pages.ts`
- Create: `components/schools/pilot-timeline.tsx`
- Create: `components/partners/first-500-model.tsx`
- Create: `app/schools/page.tsx`
- Create: `app/partners/page.tsx`
- Create: `tests/pathways.test.tsx`

**Interfaces:**
- Consumes: `PageHero`, `CtaBanner`, and the shared site shell.
- Produces: `PilotTimeline`, `First500Model`, `pilotStages`, `schoolBenefits`, and `partnerActivities`.

- [ ] **Step 1: Write failing pathway-interaction tests**

Create `tests/pathways.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { First500Model } from "../components/partners/first-500-model";
import { PilotTimeline } from "../components/schools/pilot-timeline";

describe("audience pathways", () => {
  it("explains each pilot stage", () => {
    render(<PilotTimeline />);
    fireEvent.click(screen.getByRole("button", { name: "03 · Workshops" }));
    expect(screen.getByRole("status")).toHaveTextContent("Facilitated practice");
  });

  it("shows what support enables without inventing dollar amounts", () => {
    render(<First500Model />);
    fireEvent.click(screen.getByRole("button", { name: "Evaluation" }));
    expect(screen.getByRole("status")).toHaveTextContent("learn what changes");
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests and verify missing modules fail**

Run `npm run test:unit -- tests/pathways.test.tsx`.

Expected: FAIL because the pathway components do not exist.

- [ ] **Step 3: Implement the pathway content**

Create `content/pages.ts`:

```ts
export const schoolBenefits = [
  "Age-aware classroom lesson plans for grades 4–12",
  "Facilitated workshops that turn concepts into practice",
  "A clear implementation sequence and educator orientation",
  "Feedback loops that improve the next cohort",
] as const;

export const pilotStages = [
  { id: "prepare", label: "01 · Prepare", title: "Align around the school context", body: "Confirm grade bands, scheduling, safeguarding expectations, and the questions the pilot should help answer." },
  { id: "classroom", label: "02 · Classroom", title: "Introduce shared language", body: "Educators use age-aware lessons to explore attention, judgment, safety, and media literacy." },
  { id: "workshops", label: "03 · Workshops", title: "Facilitated practice", body: "Students rehearse decisions through realistic scenarios, reflection, and guided peer discussion." },
  { id: "learn", label: "04 · Learn", title: "Reflect and improve", body: "The school and program team review feedback and decide what should change before broader delivery." },
] as const;

export const partnerActivities = [
  { id: "curriculum", label: "Curriculum", title: "Build the learning experience", body: "Develop and refine classroom lessons, workshop facilitation, and age-aware examples." },
  { id: "delivery", label: "Delivery", title: "Reach the founding cohort", body: "Prepare facilitators and support five pilot schools serving a target of 500 students." },
  { id: "evaluation", label: "Evaluation", title: "Learn what changes", body: "Collect responsible feedback, examine implementation, and use the findings to improve the next cohort." },
  { id: "partnerships", label: "Partnerships", title: "Strengthen the foundation", body: "Bring together schools, researchers, funders, and implementation partners around responsible growth." },
] as const;
```

- [ ] **Step 4: Implement the school timeline and partner model**

Create `components/schools/pilot-timeline.tsx`:

```tsx
"use client";
import { useState } from "react";
import { pilotStages } from "../../content/pages";
export function PilotTimeline() { const [active,setActive]=useState(pilotStages[0]); return <section aria-labelledby="pilot-timeline-heading" className="site-shell py-24"><h2 id="pilot-timeline-heading" className="text-5xl font-black tracking-[-.055em]">A pilot designed to learn before it scales.</h2><div className="mt-8 grid gap-8 lg:grid-cols-[.75fr_1.25fr]"><div className="grid gap-3">{pilotStages.map((stage) => <button key={stage.id} className={`rounded-2xl border-2 border-ink p-4 text-left font-black ${stage.id === active.id ? "bg-sun shadow-brutal" : "bg-paper"}`} aria-pressed={stage.id === active.id} onClick={() => setActive(stage)}>{stage.label}</button>)}</div><article role="status" aria-live="polite" className="rounded-[2.5rem] border-[3px] border-ink bg-mint p-9 shadow-[16px_18px_0_var(--ink)]"><p className="font-black uppercase tracking-[.14em]">{active.label}</p><h3 className="mt-5 font-serif text-5xl">{active.title}</h3><p className="mt-5 max-w-2xl text-lg">{active.body}</p></article></div></section>; }
```

Create `components/partners/first-500-model.tsx`:

```tsx
"use client";
import { useState } from "react";
import { partnerActivities } from "../../content/pages";
export function First500Model() { const [active,setActive]=useState(partnerActivities[0]); return <section aria-labelledby="first-500-heading" className="bg-ink py-24 text-white"><div className="site-shell"><p className="font-black uppercase tracking-[.16em] text-sun">The first 500</p><h2 id="first-500-heading" className="mt-4 text-5xl font-black tracking-[-.055em]">Support the work behind a responsible first cohort.</h2><div className="mt-8 flex flex-wrap gap-3">{partnerActivities.map((item) => <button key={item.id} className={`button ${item.id === active.id ? "bg-sun text-ink" : "border-white bg-transparent text-white"}`} aria-pressed={item.id === active.id} onClick={() => setActive(item)}>{item.label}</button>)}</div><article role="status" aria-live="polite" className="mt-8 rounded-[2.5rem] border-2 border-white bg-violet p-9"><h3 className="font-serif text-5xl">{active.title}</h3><p className="mt-5 max-w-3xl text-lg text-white/80">{active.body}</p></article><p className="mt-6 text-sm text-white/60">This model describes program activities, not a published budget or completed impact.</p></div></section>; }
```

- [ ] **Step 5: Compose both audience routes**

Create `app/schools/page.tsx`:

```tsx
import type { Metadata } from "next";
import { PageHero } from "../../components/page-hero";
import { PilotTimeline } from "../../components/schools/pilot-timeline";
import { schoolBenefits } from "../../content/pages";
export const metadata: Metadata = { title: "For schools", description: "Explore a founding-school pilot of The Thoughtful Feed curriculum for grades 4–12." };
export default function SchoolsPage() { return <main id="main-content"><PageHero eyebrow="For school leaders" title="Bring practical digital judgment into" emphasis="everyday school life." body="Join a focused founding cohort that combines classroom learning, facilitated workshops, and honest feedback." /><section className="site-shell py-24"><h2 className="text-5xl font-black tracking-[-.055em]">What a founding school receives.</h2><ul className="mt-8 grid gap-4 md:grid-cols-2">{schoolBenefits.map((item,index) => <li key={item} className={`rounded-3xl border-[3px] border-ink p-6 ${index % 2 ? "bg-sky" : "bg-sun"}`}><span className="font-black">0{index + 1}</span><p className="mt-12 font-serif text-2xl">{item}</p></li>)}</ul></section><PilotTimeline /><section id="inquiry" className="site-shell py-24"><div className="rounded-[2rem] border-[3px] border-ink bg-coral p-8"><h2 className="text-4xl font-black">Ready to shape a thoughtful pilot?</h2><p className="mt-3">Tell us about your school, grade bands, and goals.</p><a className="button mt-6 bg-paper" href="/contact?path=school">Start a school conversation</a></div></section></main>; }
```

Create `app/partners/page.tsx`:

```tsx
import type { Metadata } from "next";
import { First500Model } from "../../components/partners/first-500-model";
import { PageHero } from "../../components/page-hero";
export const metadata: Metadata = { title: "Funders & partners", description: "Fund or partner with the founding 500-student cohort of The Thoughtful Feed." };
export default function PartnersPage() { return <main id="main-content"><PageHero eyebrow="For funders and partners" title="Help a promising idea become a" emphasis="responsible first cohort." body="Support curriculum development, delivery, evaluation, and partnerships for a target of five schools and 500 students." /><First500Model /><section className="site-shell py-24"><div className="grid gap-5 md:grid-cols-2"><article className="rounded-[2rem] border-[3px] border-ink bg-mint p-8"><h2 className="font-serif text-4xl">Research and evaluation</h2><p className="mt-4">Help build a thoughtful evidence foundation without overstating early findings.</p></article><article className="rounded-[2rem] border-[3px] border-ink bg-sky p-8"><h2 className="font-serif text-4xl">Implementation partnerships</h2><p className="mt-4">Bring school relationships, facilitation expertise, or strategic guidance to the founding cohort.</p></article></div></section><section id="inquiry" className="site-shell py-24"><div className="rounded-[2rem] border-[3px] border-ink bg-coral p-8"><h2 className="text-4xl font-black">Help make the first 500 possible.</h2><p className="mt-3">Begin a funding, research, implementation, or strategic-partnership conversation.</p><a className="button mt-6 bg-paper" href="/contact?path=partner">Start a partner conversation</a></div></section></main>; }
```

- [ ] **Step 6: Verify and commit**

Run:

```bash
npm run test:unit -- tests/pathways.test.tsx
npm run build
```

Expected: PASS; the controls use `aria-pressed`, partner copy contains no dollar claims, and both routes build.

Commit:

```bash
git add app/schools app/partners components/schools components/partners content/pages.ts tests/pathways.test.tsx
git commit -m "feat: add school and partner pathways"
```

---

### Task 5: Add Impact, About, FAQ, and Contact Foundations

**Files:**
- Create: `content/faqs.ts`
- Modify: `content/pages.ts`
- Create: `app/impact/page.tsx`
- Create: `app/about/page.tsx`
- Create: `app/faq/page.tsx`
- Create: `app/contact/page.tsx`
- Create: `tests/supporting-content.test.ts`

**Interfaces:**
- Consumes: `PageHero`, `CtaBanner`, `audienceActions`, and global tokens.
- Produces: `intendedOutcomes`, `guidingPrinciples`, `faqEntries`, and the four supporting public routes.

- [ ] **Step 1: Write the failing content-integrity test**

Create `tests/supporting-content.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { faqEntries } from "../content/faqs";
import { guidingPrinciples, intendedOutcomes } from "../content/pages";

describe("supporting content", () => {
  it("keeps target language distinct from achieved impact", () => {
    expect(intendedOutcomes).toHaveLength(4);
    expect(intendedOutcomes.every((item) => item.status === "intended")).toBe(true);
  });

  it("covers curriculum status, privacy, implementation, workshops, and funding", () => {
    const categories = new Set(faqEntries.map((entry) => entry.category));
    expect(categories).toEqual(new Set(["Curriculum", "Privacy", "Schools", "Workshops", "Partnerships"]));
    expect(guidingPrinciples.length).toBeGreaterThanOrEqual(4);
  });
});
```

- [ ] **Step 2: Run the test and confirm the new exports fail**

Run `npm run test:unit -- tests/supporting-content.test.ts`.

Expected: FAIL because the FAQ module and new page-content exports do not exist.

- [ ] **Step 3: Add the supporting content**

Append to `content/pages.ts`:

```ts
export const intendedOutcomes = [
  { title: "Healthier digital habits", body: "Students recognize patterns and practice boundaries around attention and time.", status: "intended" as const },
  { title: "Stronger digital judgment", body: "Students pause, check context, and choose intentionally before acting or sharing.", status: "intended" as const },
  { title: "Safer online behavior", body: "Students protect privacy, recognize risk, and know when to seek help.", status: "intended" as const },
  { title: "Deeper media literacy", body: "Students understand influence, misinformation, persuasion, and algorithmic feeds.", status: "intended" as const },
];

export const guidingPrinciples = [
  { title: "Teach agency, not fear", body: "Young people need practical choices and confidence, not another warning lecture." },
  { title: "Practice before pressure", body: "Students rehearse judgment in a safe setting before real online moments arrive." },
  { title: "Build with schools", body: "Founding schools shape delivery and improve the framework through honest feedback." },
  { title: "Earn evidence responsibly", body: "Targets, intentions, and findings remain clearly labeled as the program develops." },
];
```

Create `content/faqs.ts`:

```ts
export type FaqCategory = "Curriculum" | "Privacy" | "Schools" | "Workshops" | "Partnerships";
export const faqEntries: { category: FaqCategory; question: string; answer: string }[] = [
  { category: "Curriculum", question: "Is the curriculum already validated?", answer: "Not yet. The Thoughtful Feed is an early-stage framework preparing for a focused founding cohort. The website distinguishes intended outcomes from future evidence." },
  { category: "Curriculum", question: "Which ages does the curriculum serve?", answer: "The initial framework serves grades 4–12 through grades 4–5 Foundations, grades 6–8 Navigation, and grades 9–12 Agency." },
  { category: "Privacy", question: "Does the website collect student information?", answer: "No. The public website and sample lesson do not collect student data, profiles, or assessment responses." },
  { category: "Schools", question: "What would a pilot school receive?", answer: "The proposed model combines age-aware classroom lessons, facilitated workshops, educator orientation, and a structured feedback process." },
  { category: "Schools", question: "What would a pilot school contribute?", answer: "A founding school would help align scheduling and safeguarding expectations, support delivery, and provide implementation feedback." },
  { category: "Workshops", question: "Who leads the workshops?", answer: "The facilitation model will be finalized with founding partners. Workshops are designed to be human-led and coordinated with each school." },
  { category: "Partnerships", question: "What kinds of partners are helpful now?", answer: "The initiative welcomes funding, research, implementation, school-network, and strategic partners who support responsible early development." },
  { category: "Partnerships", question: "Can I make a donation on the website?", answer: "Not in the initial version. Prospective funders can begin a conversation through the partner inquiry form." },
];
```

- [ ] **Step 4: Implement the four supporting routes**

Create `app/impact/page.tsx`:

```tsx
import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { PageHero } from "../../components/page-hero";
import { intendedOutcomes } from "../../content/pages";
export const metadata: Metadata = { title: "Impact", description: "See The Thoughtful Feed's founding-year targets, intended outcomes, and responsible evaluation approach." };
export default function ImpactPage() { return <main id="main-content"><PageHero eyebrow="Impact foundation" title="Begin with targets. Grow toward" emphasis="evidence." body="The first year is designed to learn deeply with five pilot schools and a target of 500 students." /><section className="site-shell py-24"><div className="grid gap-5 md:grid-cols-2"><article className="rounded-[2rem] border-[3px] border-ink bg-sun p-8"><strong className="text-8xl tracking-[-.07em]">5</strong><h2 className="mt-7 font-serif text-3xl">pilot schools targeted</h2></article><article className="rounded-[2rem] border-[3px] border-ink bg-mint p-8"><strong className="text-8xl tracking-[-.07em]">500</strong><h2 className="mt-7 font-serif text-3xl">students targeted</h2></article></div><p className="mt-5 font-bold">These figures are founding-year goals, not achieved results.</p></section><section className="bg-ink py-24 text-white"><div className="site-shell"><h2 className="text-5xl font-black">What the program intends to strengthen.</h2><div className="mt-8 grid gap-4 md:grid-cols-2">{intendedOutcomes.map((item) => <details key={item.title} className="rounded-3xl border-2 border-white p-6"><summary className="cursor-pointer font-serif text-3xl"><span className="mb-4 block text-xs font-black uppercase tracking-[.14em] text-sun">Intended outcome</span>{item.title}</summary><p className="mt-4 text-white/70">{item.body}</p></details>)}</div></div></section><CtaBanner /></main>; }
```

Create `app/about/page.tsx`:

```tsx
import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { PageHero } from "../../components/page-hero";
import { guidingPrinciples } from "../../content/pages";
export const metadata: Metadata = { title: "About", description: "Learn why The Thoughtful Feed is building a practical, human approach to social-media education." };
export default function AboutPage() { return <main id="main-content"><PageHero eyebrow="About the initiative" title="A human response to a challenge that starts" emphasis="close to home." body="The Thoughtful Feed began after seeing younger siblings and children struggle with unhealthy social-media use—and asking what schools could teach before habits harden." /><section className="site-shell py-24"><h2 className="text-5xl font-black">Principles for building responsibly.</h2><div className="mt-8 grid gap-5 md:grid-cols-2">{guidingPrinciples.map((item,index) => <details key={item.title} className={`rounded-[2rem] border-[3px] border-ink p-7 ${["bg-sun","bg-mint","bg-sky","bg-paper"][index]}`}><summary className="cursor-pointer font-serif text-3xl"><span className="mb-10 block font-sans text-sm font-black">0{index + 1}</span>{item.title}</summary><p className="mt-4">{item.body}</p></details>)}</div></section><CtaBanner /></main>; }
```

Create `app/faq/page.tsx`:

```tsx
import type { Metadata } from "next";
import { CtaBanner } from "../../components/cta-banner";
import { PageHero } from "../../components/page-hero";
import { faqEntries } from "../../content/faqs";
export const metadata: Metadata = { title: "FAQ", description: "Answers about The Thoughtful Feed curriculum, school pilots, privacy, workshops, and partnerships." };
export default function FaqPage() { return <main id="main-content"><PageHero eyebrow="Frequently asked questions" title="Clear answers for an" emphasis="early-stage program." body="What is decided, what is still being developed, and how founding partners can help." /><section className="site-shell py-24"><div className="grid gap-4">{faqEntries.map((entry) => <details key={entry.question} className="rounded-3xl border-2 border-ink bg-paper p-6"><summary className="cursor-pointer font-black"><span className="mr-4 text-violet">{entry.category}</span>{entry.question}</summary><p className="mt-4 max-w-4xl text-ink/70">{entry.answer}</p></details>)}</div></section><CtaBanner /></main>; }
```

Create `app/contact/page.tsx`:

```tsx
import type { Metadata } from "next";
import { PageHero } from "../../components/page-hero";
import { audienceActions } from "../../content/site";
export const metadata: Metadata = { title: "Contact", description: "Start a conversation with The Thoughtful Feed about a school pilot, funding, or partnership." };
export default function ContactPage() { return <main id="main-content"><PageHero eyebrow="Get involved" title="Choose the conversation that fits" emphasis="your role." body="School leaders, funders, researchers, and implementation partners can help shape the founding cohort." /><section className="site-shell grid gap-5 py-24 md:grid-cols-2">{audienceActions.map((action) => <article key={action.audience} className={`rounded-[2rem] border-[3px] border-ink p-8 ${action.audience === "school" ? "bg-mint" : "bg-sun"}`}><h2 className="font-serif text-4xl">{action.audience === "school" ? "For school leaders" : "For funders and partners"}</h2><p className="mt-4">{action.audience === "school" ? "Discuss grade bands, delivery, scheduling, and a possible founding-school pilot." : "Discuss funding, research, implementation, or strategic collaboration."}</p><a className="button mt-8 bg-paper" href={action.href}>{action.label}</a></article>)}</section><section className="site-shell pb-24"><p className="rounded-3xl border-2 border-ink bg-sky p-6">For other collaboration questions, email <a className="font-black underline" href="mailto:zahy@sas.upenn.edu">zahy@sas.upenn.edu</a>.</p></section></main>; }
```

- [ ] **Step 5: Verify and commit**

Run:

```bash
npm run test:unit -- tests/supporting-content.test.ts
npm run build
```

Expected: PASS; all four routes build, intended outcomes are labeled, and no empty future team, advisor, or resource modules render.

Commit:

```bash
git add app/impact app/about app/faq app/contact content tests/supporting-content.test.ts
git commit -m "feat: add impact and institutional content"
```

---

### Task 6: Implement Inquiry Validation, Persistence, and Notification Workflow

**Files:**
- Create: `lib/inquiries/types.ts`
- Create: `lib/inquiries/validation.ts`
- Create: `lib/inquiries/repository.ts`
- Create: `lib/inquiries/notify.ts`
- Create: `lib/inquiries/handler.ts`
- Create: `app/api/inquiries/route.ts`
- Modify: `db/schema.ts`
- Modify: `.openai/hosting.json`
- Create via generator: `drizzle/0000_initial_inquiries.sql`, `drizzle/meta/0000_snapshot.json`, and updated `drizzle/meta/_journal.json`
- Create: `tests/inquiry-validation.test.ts`
- Create: `tests/inquiry-handler.test.ts`
- Modify: `package.json` and `package-lock.json`

**Interfaces:**
- Consumes: Cloudflare `DB`, `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, and optional `INQUIRY_TO_EMAIL` hosted values.
- Produces: `validateInquiry(input, now)`, `InquiryRepository`, `createD1InquiryRepository()`, `notifyInquiry(record)`, and `createInquiryHandler(dependencies)`.

- [ ] **Step 1: Write failing validation tests**

Create `tests/inquiry-validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { validateInquiry } from "../lib/inquiries/validation";

const now = 1_800_000_000_000;
const validSchool = { kind: "school", name: "Alex Rivera", role: "Principal", email: " ALEX@EXAMPLE.ORG ", organization: "North School", location: "Philadelphia, PA", gradeBands: ["Grades 6–8"], interest: "pilot", message: "We are exploring a founding pilot.", consent: true, website: "", startedAt: now - 5000 };

describe("inquiry validation", () => {
  it("normalizes a valid school inquiry", () => {
    const result = validateInquiry(validSchool, now);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.email).toBe("alex@example.org");
  });

  it("rejects missing consent, invalid email, and impossibly fast completion", () => {
    const result = validateInquiry({ ...validSchool, email: "wrong", consent: false, startedAt: now - 200 }, now);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors).toMatchObject({ email: expect.any(String), consent: expect.any(String), startedAt: expect.any(String) });
  });
});
```

- [ ] **Step 2: Write failing workflow tests**

Create `tests/inquiry-handler.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { createInquiryHandler } from "../lib/inquiries/handler";
import type { InquiryRepository } from "../lib/inquiries/repository";

const payload = { kind: "partner", name: "Jordan Lee", role: "Program Officer", email: "jordan@example.org", organization: "Example Foundation", interest: "funding", message: "Interested in the first cohort.", consent: true, website: "", startedAt: 1_799_999_990_000 };

function request(body: unknown) { return new Request("http://localhost/api/inquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }

describe("inquiry handler", () => {
  it("stores before notifying and marks notification success", async () => {
    const events: string[] = [];
    const repository: InquiryRepository = { countRecentByEmail: vi.fn(async () => 0), create: vi.fn(async () => { events.push("stored"); return 42; }), setNotificationStatus: vi.fn(async (_id,status) => { events.push(status); }) };
    const handler = createInquiryHandler({ repository, notify: vi.fn(async () => { events.push("notified"); return "sent" as const; }), now: () => 1_800_000_000_000 });
    const response = await handler(request(payload));
    expect(response.status).toBe(201);
    expect(events).toEqual(["stored", "notified", "sent"]);
  });

  it("keeps a saved inquiry successful when notification fails", async () => {
    const repository: InquiryRepository = { countRecentByEmail: vi.fn(async () => 0), create: vi.fn(async () => 7), setNotificationStatus: vi.fn(async () => undefined) };
    const handler = createInquiryHandler({ repository, notify: vi.fn(async () => { throw new Error("mail unavailable"); }), now: () => 1_800_000_000_000 });
    const response = await handler(request(payload));
    expect(response.status).toBe(201);
    expect(repository.setNotificationStatus).toHaveBeenCalledWith(7, "failed");
  });

  it("throttles a fourth recent inquiry from the same normalized email", async () => {
    const repository: InquiryRepository = { countRecentByEmail: vi.fn(async () => 3), create: vi.fn(async () => 1), setNotificationStatus: vi.fn(async () => undefined) };
    const handler = createInquiryHandler({ repository, notify: vi.fn(async () => "sent" as const), now: () => 1_800_000_000_000 });
    expect((await handler(request(payload))).status).toBe(429);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("returns a recoverable error when durable storage is unavailable", async () => {
    const repository: InquiryRepository = { countRecentByEmail: vi.fn(async () => 0), create: vi.fn(async () => { throw new Error("database unavailable"); }), setNotificationStatus: vi.fn(async () => undefined) };
    const handler = createInquiryHandler({ repository, notify: vi.fn(async () => "sent" as const), now: () => 1_800_000_000_000 });
    const response = await handler(request(payload));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ formError: expect.stringContaining("safely save") });
  });
});
```

- [ ] **Step 3: Run both tests and confirm missing modules fail**

Run:

```bash
npm run test:unit -- tests/inquiry-validation.test.ts tests/inquiry-handler.test.ts
```

Expected: FAIL because the inquiry modules do not exist.

- [ ] **Step 4: Implement inquiry types and validation**

Create `lib/inquiries/types.ts`:

```ts
export type InquiryKind = "school" | "partner";
export type NotificationStatus = "pending" | "sent" | "failed" | "not_configured";
export type InquiryInput = { kind?: unknown; name?: unknown; role?: unknown; email?: unknown; organization?: unknown; location?: unknown; gradeBands?: unknown; interest?: unknown; message?: unknown; consent?: unknown; website?: unknown; startedAt?: unknown };
export type NormalizedInquiry = { kind: InquiryKind; name: string; role: string; email: string; organization: string; location: string; gradeBands: string[]; interest: string; message: string; consent: true; createdAt: string };
export type InquiryField = "kind" | "name" | "role" | "email" | "organization" | "location" | "gradeBands" | "interest" | "message" | "consent" | "startedAt";
export type ValidationResult = { ok: true; value: NormalizedInquiry } | { ok: false; fieldErrors: Partial<Record<InquiryField, string>> };
```

Create `lib/inquiries/validation.ts`:

```ts
import type { InquiryInput, InquiryKind, NormalizedInquiry, ValidationResult } from "./types";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const interests: Record<InquiryKind, Set<string>> = { school: new Set(["pilot","workshop","curriculum","conversation"]), partner: new Set(["funding","research","implementation","strategic","conversation"]) };
const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export function validateInquiry(input: InquiryInput, now = Date.now()): ValidationResult {
  const kind = input.kind === "school" || input.kind === "partner" ? input.kind : null;
  const name = text(input.name, 120); const role = text(input.role, 120); const email = text(input.email, 254).toLowerCase(); const organization = text(input.organization, 180); const location = text(input.location, 180); const interest = text(input.interest, 40); const message = text(input.message, 2000); const startedAt = typeof input.startedAt === "number" ? input.startedAt : 0; const gradeBands = Array.isArray(input.gradeBands) ? input.gradeBands.filter((item): item is string => typeof item === "string").map((item) => item.slice(0, 40)).slice(0, 3) : [];
  const fieldErrors: Record<string,string> = {};
  if (!kind) fieldErrors.kind = "Choose a school or partner inquiry.";
  if (name.length < 2) fieldErrors.name = "Enter your name.";
  if (role.length < 2) fieldErrors.role = "Enter your role.";
  if (!emailPattern.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (organization.length < 2) fieldErrors.organization = "Enter your school, district, or organization.";
  if (kind && !interests[kind].has(interest)) fieldErrors.interest = "Choose a valid area of interest.";
  if (input.consent !== true) fieldErrors.consent = "Confirm that we may respond to your inquiry.";
  if (!startedAt || now - startedAt < 1500) fieldErrors.startedAt = "Please take a moment and submit again.";
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: { kind: kind!, name, role, email, organization, location, gradeBands, interest, message, consent: true, createdAt: new Date(now).toISOString() } };
}
```

- [ ] **Step 5: Implement the dependency-injected workflow**

Create `lib/inquiries/repository.ts` initially with the interface and D1 implementation:

```ts
import { and, eq, gte } from "drizzle-orm";
import { getDb } from "../../db";
import { inquiries } from "../../db/schema";
import type { NormalizedInquiry, NotificationStatus } from "./types";

export interface InquiryRepository { countRecentByEmail(email: string, since: string): Promise<number>; create(value: NormalizedInquiry): Promise<number>; setNotificationStatus(id: number, status: NotificationStatus): Promise<void>; }

export function createD1InquiryRepository(): InquiryRepository {
  const db = getDb();
  return {
    async countRecentByEmail(email, since) { const rows = await db.select({ id: inquiries.id }).from(inquiries).where(and(eq(inquiries.email,email),gte(inquiries.createdAt,since))).limit(3); return rows.length; },
    async create(value) { const [row] = await db.insert(inquiries).values({ ...value, gradeBands: JSON.stringify(value.gradeBands), notificationStatus: "pending" }).returning({ id: inquiries.id }); return row.id; },
    async setNotificationStatus(id,status) { await db.update(inquiries).set({ notificationStatus: status }).where(eq(inquiries.id,id)); },
  };
}
```

Create `lib/inquiries/handler.ts`:

```ts
import type { InquiryRepository } from "./repository";
import type { NormalizedInquiry } from "./types";
import { validateInquiry } from "./validation";
type Dependencies = { repository: InquiryRepository; notify: (record: NormalizedInquiry & { id: number }) => Promise<"sent" | "not_configured">; now?: () => number };

export function createInquiryHandler({ repository, notify, now = Date.now }: Dependencies) {
  return async function handle(request: Request) {
    let input: Record<string, unknown>;
    try { input = await request.json() as Record<string, unknown>; } catch { return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 }); }
    if (typeof input.website === "string" && input.website.trim()) return new Response(null, { status: 204 });
    const currentTime = now(); const result = validateInquiry(input, currentTime);
    if (!result.ok) return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });
    const since = new Date(currentTime - 60 * 60 * 1000).toISOString();
    let recent: number;
    try { recent = await repository.countRecentByEmail(result.value.email, since); } catch { return Response.json({ formError: "We could not safely check recent inquiries. Your answers are still here; please try again." }, { status: 503 }); }
    if (recent >= 3) return Response.json({ formError: "We received several recent inquiries from this address. Please try again later." }, { status: 429 });
    let id: number;
    try { id = await repository.create(result.value); } catch { return Response.json({ formError: "We could not safely save your inquiry. Your answers are still here; please try again." }, { status: 503 }); }
    try { const status = await notify({ ...result.value, id }); await repository.setNotificationStatus(id, status); } catch { try { await repository.setNotificationStatus(id, "failed"); } catch { /* the saved inquiry remains the source of truth */ } }
    return Response.json({ id, message: "Your inquiry is safely received. We’ll be in touch." }, { status: 201 });
  };
}
```

- [ ] **Step 6: Add D1 schema and binding**

Replace `db/schema.ts` with:

```ts
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(), name: text("name").notNull(), role: text("role").notNull(), email: text("email").notNull(), organization: text("organization").notNull(), location: text("location").notNull().default(""), gradeBands: text("grade_bands").notNull().default("[]"), interest: text("interest").notNull(), message: text("message").notNull().default(""), consent: integer("consent", { mode: "boolean" }).notNull(), notificationStatus: text("notification_status").notNull().default("pending"), createdAt: text("created_at").notNull(),
}, (table) => [index("inquiries_email_created_idx").on(table.email, table.createdAt)]);
```

Change `.openai/hosting.json` to:

```json
{ "d1": "DB", "r2": null }
```

Run:

```bash
npm run db:generate -- --name initial_inquiries
```

Expected: Drizzle creates `drizzle/0000_initial_inquiries.sql` and `drizzle/meta/0000_snapshot.json`. Inspect the SQL and verify it creates only the `inquiries` table with the columns above.

- [ ] **Step 7: Implement Resend notification and production route**

Run:

```bash
npm install resend@6.17.2
```

Create `lib/inquiries/notify.ts`:

```ts
import { env } from "cloudflare:workers";
import { Resend } from "resend";
import type { NormalizedInquiry } from "./types";
type MailEnv = { RESEND_API_KEY?: string; INQUIRY_FROM_EMAIL?: string; INQUIRY_TO_EMAIL?: string };
export async function notifyInquiry(record: NormalizedInquiry & { id: number }): Promise<"sent" | "not_configured"> {
  const values = env as unknown as MailEnv;
  if (!values.RESEND_API_KEY || !values.INQUIRY_FROM_EMAIL) return "not_configured";
  const resend = new Resend(values.RESEND_API_KEY);
  const lines = [`Inquiry #${record.id}`,`Type: ${record.kind}`,`Name: ${record.name}`,`Role: ${record.role}`,`Email: ${record.email}`,`Organization: ${record.organization}`,`Location: ${record.location || "Not provided"}`,`Grade bands: ${record.gradeBands.join(", ") || "Not provided"}`,`Interest: ${record.interest}`,"",record.message || "No message provided."];
  const result = await resend.emails.send({ from: values.INQUIRY_FROM_EMAIL, to: values.INQUIRY_TO_EMAIL ?? "zahy@sas.upenn.edu", replyTo: record.email, subject: `${record.kind === "school" ? "School" : "Partner"} inquiry from ${record.organization}`, text: lines.join("\n") });
  if (result.error) throw new Error(result.error.message);
  return "sent";
}
```

Create `app/api/inquiries/route.ts`:

```ts
import { createInquiryHandler } from "../../../lib/inquiries/handler";
import { notifyInquiry } from "../../../lib/inquiries/notify";
import { createD1InquiryRepository } from "../../../lib/inquiries/repository";
export async function POST(request: Request) { const handle = createInquiryHandler({ repository: createD1InquiryRepository(), notify: notifyInquiry }); return handle(request); }
```

- [ ] **Step 8: Run focused tests, build, and commit**

Run:

```bash
npm run test:unit -- tests/inquiry-validation.test.ts tests/inquiry-handler.test.ts
npm run build
```

Expected: PASS; build includes `/api/inquiries`; notification failure does not erase a stored record.

Commit:

```bash
git add lib/inquiries app/api/inquiries db/schema.ts .openai/hosting.json drizzle package.json package-lock.json tests/inquiry-validation.test.ts tests/inquiry-handler.test.ts
git commit -m "feat: add durable inquiry workflow"
```

---

### Task 7: Build and Integrate the Inquiry Forms

**Files:**
- Create: `components/forms/inquiry-form.tsx`
- Modify: `app/schools/page.tsx`
- Modify: `app/partners/page.tsx`
- Modify: `app/contact/page.tsx`
- Create: `tests/inquiry-form.test.tsx`

**Interfaces:**
- Consumes: `POST /api/inquiries` and the `InquiryKind`/field-error contract.
- Produces: `InquiryForm({ kind })` with accessible labels, stable values, validation feedback, retry behavior, and success confirmation.

- [ ] **Step 1: Write failing form tests**

Create `tests/inquiry-form.test.tsx`:

```tsx
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "../components/forms/inquiry-form";

afterEach(() => vi.unstubAllGlobals());

describe("inquiry form", () => {
  it("submits a partner inquiry and announces safe receipt", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: 9, message: "Your inquiry is safely received. We’ll be in touch." }), { status: 201, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    render(<InquiryForm kind="partner" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Jordan Lee" } });
    fireEvent.change(screen.getByLabelText("Role"), { target: { value: "Program Officer" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jordan@example.org" } });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "Example Foundation" } });
    fireEvent.change(screen.getByLabelText("Area of interest"), { target: { value: "funding" } });
    fireEvent.click(screen.getByLabelText("You may respond to this inquiry"));
    fireEvent.submit(screen.getByRole("form", { name: "Funder and partner inquiry" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("safely received"));
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(payload).toMatchObject({ kind: "partner", email: "jordan@example.org", interest: "funding", consent: true });
  });

  it("retains values and displays a server field error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ fieldErrors: { email: "Enter a valid email address." } }), { status: 400, headers: { "content-type": "application/json" } })));
    render(<InquiryForm kind="school" />);
    const email = screen.getByLabelText("Email");
    fireEvent.change(email, { target: { value: "wrong" } });
    fireEvent.submit(screen.getByRole("form", { name: "School inquiry" }));
    await waitFor(() => expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument());
    expect(email).toHaveValue("wrong");
  });
});
```

- [ ] **Step 2: Run the test and verify the missing form fails**

Run `npm run test:unit -- tests/inquiry-form.test.tsx`.

Expected: FAIL because `InquiryForm` does not exist.

- [ ] **Step 3: Implement the accessible form**

Create `components/forms/inquiry-form.tsx`:

```tsx
"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import type { InquiryField, InquiryKind } from "../../lib/inquiries/types";

const interestOptions = {
  school: [["pilot","Founding-school pilot"],["workshop","Workshop"],["curriculum","Curriculum partnership"],["conversation","General conversation"]],
  partner: [["funding","Funding"],["research","Research"],["implementation","Implementation"],["strategic","Strategic partnership"],["conversation","General conversation"]],
} as const;

export function InquiryForm({ kind }: { kind: InquiryKind }) {
  const [startedAt] = useState(() => Date.now());
  const [busy,setBusy] = useState(false);
  const [fieldErrors,setFieldErrors] = useState<Partial<Record<InquiryField,string>>>({});
  const [formError,setFormError] = useState("");
  const [receipt,setReceipt] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setFieldErrors({}); setFormError("");
    const form = event.currentTarget; const data = new FormData(form);
    const payload = { kind, name:data.get("name"), role:data.get("role"), email:data.get("email"), organization:data.get("organization"), location:data.get("location"), gradeBands:data.getAll("gradeBands"), interest:data.get("interest"), message:data.get("message"), consent:data.get("consent") === "yes", website:data.get("website"), startedAt };
    try {
      const response = await fetch("/api/inquiries", { method:"POST", headers:{ "content-type":"application/json" }, body:JSON.stringify(payload) });
      const result = await response.json() as { message?:string; formError?:string; fieldErrors?:Partial<Record<InquiryField,string>> };
      if (!response.ok) { setFieldErrors(result.fieldErrors ?? {}); setFormError(result.formError ?? "Review the form and try again."); return; }
      setReceipt(result.message ?? "Your inquiry is safely received. We’ll be in touch.");
    } catch { setFormError("We could not reach the inquiry service. Your answers are still here; please try again."); }
    finally { setBusy(false); }
  }

  if (receipt) return <div role="status" className="rounded-[2rem] border-[3px] border-ink bg-mint p-8"><h3 className="font-serif text-4xl">Thank you.</h3><p className="mt-3 text-lg">{receipt}</p></div>;
  const title = kind === "school" ? "School inquiry" : "Funder and partner inquiry";
  const inputClass = "mt-2 min-h-12 w-full rounded-xl border-2 border-ink bg-white px-4 py-3";
  const error = (field: InquiryField) => fieldErrors[field] ? <span id={`${field}-error`} className="mt-1 block text-sm font-bold text-red-800">{fieldErrors[field]}</span> : null;
  return <form aria-label={title} onSubmit={submit} className="grid gap-5 rounded-[2.5rem] border-[3px] border-ink bg-paper p-7 shadow-[16px_18px_0_var(--ink)]" noValidate>
    <h2 className="font-serif text-4xl">{title}</h2>
    <div className="grid gap-5 md:grid-cols-2"><label>Name<input className={inputClass} name="name" required aria-describedby={fieldErrors.name ? "name-error" : undefined} />{error("name")}</label><label>Role<input className={inputClass} name="role" required aria-describedby={fieldErrors.role ? "role-error" : undefined} />{error("role")}</label></div>
    <div className="grid gap-5 md:grid-cols-2"><label>Email<input className={inputClass} name="email" type="email" required aria-describedby={fieldErrors.email ? "email-error" : undefined} />{error("email")}</label><label>{kind === "school" ? "School or district" : "Organization"}<input className={inputClass} name="organization" required aria-describedby={fieldErrors.organization ? "organization-error" : undefined} />{error("organization")}</label></div>
    {kind === "school" && <><label>Location<input className={inputClass} name="location" /></label><fieldset><legend className="font-bold">Relevant grade bands</legend><div className="mt-3 flex flex-wrap gap-4">{["Grades 4–5","Grades 6–8","Grades 9–12"].map((band) => <label key={band} className="flex items-center gap-2"><input type="checkbox" name="gradeBands" value={band} />{band}</label>)}</div></fieldset></>}
    <label>Area of interest<select className={inputClass} name="interest" defaultValue="" required aria-describedby={fieldErrors.interest ? "interest-error" : undefined}><option value="" disabled>Choose one</option>{interestOptions[kind].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select>{error("interest")}</label>
    <label>Message <span className="text-ink/55">(optional)</span><textarea className={`${inputClass} min-h-36`} name="message" maxLength={2000} /></label>
    <label className="flex items-start gap-3"><input className="mt-1 size-5" name="consent" type="checkbox" value="yes" required /><span>You may respond to this inquiry. No student information is being submitted.</span></label>{error("consent")}
    <label className="absolute -left-[9999px]" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    {formError && <p role="alert" className="rounded-xl bg-red-100 p-4 font-bold text-red-900">{formError}</p>}
    <button className="button button-primary justify-self-start" disabled={busy} type="submit">{busy ? "Sending…" : "Send inquiry"}</button>
  </form>;
}
```

- [ ] **Step 4: Integrate the forms into all relevant routes**

In `app/schools/page.tsx`, replace the final `#inquiry` section with:

```tsx
<section id="inquiry" className="site-shell py-24"><div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr]"><div><p className="font-black uppercase tracking-[.16em] text-violet">Start a school conversation</p><h2 className="mt-4 text-5xl font-black">Shape a thoughtful pilot with us.</h2><p className="mt-5 text-lg text-ink/70">Tell us about your school, grade bands, and what you hope students will gain.</p></div><InquiryForm kind="school" /></div></section>
```

Add `import { InquiryForm } from "../../components/forms/inquiry-form";`.

In `app/partners/page.tsx`, replace the final `#inquiry` section with the same grid using `<InquiryForm kind="partner" />`, heading “Help make the first 500 possible,” and partner-specific body copy.

In `app/contact/page.tsx`, keep the path chooser and add:

```tsx
<section className="site-shell grid gap-12 pb-24 xl:grid-cols-2"><InquiryForm kind="school" /><InquiryForm kind="partner" /></section>
```

- [ ] **Step 5: Verify form behavior and commit**

Run:

```bash
npm run test:unit -- tests/inquiry-form.test.tsx
npm run build
```

Expected: PASS; `/schools`, `/partners`, and `/contact` server-render both form types with explicit labels and no student-data fields.

Commit:

```bash
git add components/forms app/schools app/partners app/contact tests/inquiry-form.test.tsx
git commit -m "feat: add school and partner inquiry forms"
```

---

### Task 8: Finalize Navigation, Metadata, Social Sharing, and Rendered-Route Tests

**Files:**
- Modify: `components/site-header.tsx`
- Modify: `app/layout.tsx`
- Create: `app/sitemap.xml/route.ts`
- Create: `app/robots.txt/route.ts`
- Replace: `tests/rendered-html.test.mjs`
- Create through image generation: `public/og.png`
- Delete with `apply_patch`: starter `public/window.svg`, `public/globe.svg`, `public/file.svg`, and generic `public/favicon.svg`

**Interfaces:**
- Consumes: all eight routes, final brand copy, incoming request headers, and generated `/og.png`.
- Produces: mobile navigation, host-aware absolute Open Graph metadata, sitemap/robots routes, and release-level server-render checks.

- [ ] **Step 1: Write the failing built-route test**

Replace `tests/rendered-html.test.mjs` with:

```js
import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request(`https://thoughtful.example${pathname}`, { headers: { accept: "text/html", host: "thoughtful.example", "x-forwarded-host": "thoughtful.example", "x-forwarded-proto": "https" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

for (const [pathname, heading] of [["/","Teach them to shape it"],["/curriculum","Skills for life online"],["/schools","Bring practical digital judgment"],["/partners","responsible first cohort"],["/impact","Grow toward"],["/about","close to home"],["/faq","Clear answers"],["/contact","Choose the conversation"]]) {
  test(`renders ${pathname}`, async () => { const response = await render(pathname); assert.equal(response.status,200); const html = await response.text(); assert.match(html,new RegExp(heading,"i")); assert.doesNotMatch(html,/codex-preview|react-loading-skeleton|Your site is taking shape/i); });
}

test("home metadata uses the incoming host and bespoke social image", async () => {
  const html = await (await render("/")).text();
  assert.match(html,/<meta[^>]+property="og:image"[^>]+https:\/\/thoughtful\.example\/og\.png/i);
  assert.match(html,/<meta[^>]+name="twitter:card"[^>]+summary_large_image/i);
});
```

- [ ] **Step 2: Run the rendered test and verify missing metadata fails**

Run `npm run test:rendered`.

Expected: route tests may pass, but the final metadata test FAILS because `/og.png` and host-aware metadata are not wired.

- [ ] **Step 3: Add a keyboard-accessible mobile navigation**

Replace the hidden-mobile gap inside `components/site-header.tsx` with a desktop nav and native disclosure:

```tsx
<nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-bold lg:flex">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
<details className="relative lg:hidden"><summary className="button cursor-pointer bg-paper">Menu</summary><nav aria-label="Mobile" className="absolute right-0 top-14 z-50 grid min-w-64 gap-3 rounded-2xl border-2 border-ink bg-paper p-5 shadow-brutal">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></details>
```

Keep the primary school CTA visible at wide widths and hide it below `sm` to prevent crowding.

- [ ] **Step 4: Generate exactly one bespoke social card once final headline and palette are frozen**

Invoke the image-generation skill once with this prompt:

```text
Create a complete 1200×630 landscape social-sharing card for “The Thoughtful Feed,” an educational initiative helping young people live well online. Use a warm cream background, deep ink typography, electric violet, coral, sunflower yellow, and mint accents. The main text must read exactly: “Don’t just warn them about the feed. Teach them to shape it.” Include the name “The Thoughtful Feed” and the line “Helping young people live well online.” Build one cohesive bold editorial composition with tactile borders, layered social-feed cards, circular motion paths, and clear high-contrast typography. No browser chrome, phone frame, unrelated logo, stock-photo montage, or watermark.
```

Inspect the returned image for exact text. Retry once only if the text is incorrect or illegible. Save the validated result as `public/og.png` without producing additional candidates.

- [ ] **Step 5: Make metadata host-aware and add discovery routes**

Replace root metadata in `app/layout.tsx` with:

```tsx
import { headers } from "next/headers";
import type { Metadata } from "next";
export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const image = new URL("/og.png", base).toString();
  return { metadataBase:base, title:{ default:siteMeta.name, template:`%s · ${siteMeta.name}` }, description:siteMeta.description, openGraph:{ type:"website", siteName:siteMeta.name, title:siteMeta.name, description:siteMeta.description, images:[{ url:image, width:1200, height:630, alt:"The Thoughtful Feed — helping young people live well online" }] }, twitter:{ card:"summary_large_image", title:siteMeta.name, description:siteMeta.description, images:[image] } };
}
```

Keep the existing `RootLayout` function and imports. Remove the generic starter icon declaration.

Create `app/sitemap.xml/route.ts`:

```ts
const paths = ["/","/curriculum","/schools","/partners","/impact","/about","/faq","/contact"];
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const urls = paths.map((path) => `<url><loc>${escape(`${origin}${path}`)}</loc><changefreq>${path === "/" ? "monthly" : "yearly"}</changefreq><priority>${path === "/" ? "1.0" : "0.7"}</priority></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers:{ "content-type":"application/xml; charset=utf-8" } });
}
```

Create `app/robots.txt/route.ts`:

```ts
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`, { headers:{ "content-type":"text/plain; charset=utf-8" } });
}
```

- [ ] **Step 6: Delete generic starter assets, run release tests, and commit**

Use `apply_patch` to delete the four unused starter SVG files. Then run:

```bash
npm test
npm run lint
```

Expected: all unit and rendered tests PASS, lint exits `0`, all eight routes render, and no starter preview marker or generic asset reference remains.

Commit:

```bash
git add app components public tests package.json package-lock.json
git commit -m "feat: finalize metadata and public navigation"
```

---

### Task 9: Full Verification, Live Inquiry Delivery, and Sites Publishing

**Files:**
- Modify only if verification reveals a requirement mismatch.
- Hosted configuration: `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, and optional `INQUIRY_TO_EMAIL`.

**Interfaces:**
- Consumes: the complete application, D1 migration, Resend credentials, and Sites hosting workflow.
- Produces: a validated deployed Sites URL, verified recipient delivery to `zahy@sas.upenn.edu`, and a clean development teardown.

- [ ] **Step 1: Run the complete automated verification from a clean working tree**

Run:

```bash
git status --short
npm test
npm run lint
```

Expected: status shows no unintended changes; tests and lint exit `0`. If any fail, use `superpowers:systematic-debugging` before changing code.

- [ ] **Step 2: Perform explicit browser QA on the retained local preview**

Use the in-app Browser workflow and check:

1. `/` at mobile and desktop widths: hero, three feed phases, lesson response, targets, and dual CTA.
2. `/curriculum`: keyboard-select all three grade bands and confirm content changes.
3. `/schools`: select each pilot stage and confirm the school form labels and focus order.
4. `/partners`: select each first-500 activity and confirm there are no invented dollar figures.
5. `/impact`, `/about`, `/faq`, and `/contact`: verify headings, disclosure controls, forms, and no empty modules.
6. Enable reduced motion and verify the story remains complete without required animation.
7. Confirm no horizontal overflow at 320px, 768px, 1280px, and 1600px widths.

Expected: no clipping, inaccessible control, unreadable contrast, broken route, or misleading impact claim.

- [ ] **Step 3: Review the generated D1 migration and production secret requirements**

Confirm `.openai/hosting.json` declares `DB`, the generated migration creates only the inquiry table, and no `.env*` file is staged. Ask the user to configure a Resend API key and verified sender address through Sites hosted runtime values; never request that the key be pasted into source or committed.

Configure `RESEND_API_KEY` with the user's hosted secret, `INQUIRY_FROM_EMAIL` with their verified sender address, and `INQUIRY_TO_EMAIL` with `zahy@sas.upenn.edu`.

- [ ] **Step 4: Publish with Sites and apply the real origin**

Invoke the `sites-hosting` skill. Deploy the built site with its D1 binding and migration and record the returned Sites URL. The host-aware metadata, sitemap, and robots routes must use the request origin without a code patch.

Expected: the public URL returns `200` for all eight routes, `/og.png`, `/sitemap.xml`, and `/robots.txt`.

- [ ] **Step 5: Verify one live inquiry end to end**

Submit one clearly labeled production test inquiry through the school form using the user's email address. Confirm:

1. The browser shows the safe-receipt confirmation.
2. The D1 record exists with `notification_status = "sent"`.
3. The email arrives at `zahy@sas.upenn.edu` with reply-to set to the submitted address.

If the email fails, keep the record, inspect notification status, fix configuration only, and retry with a second clearly labeled test. Do not delete either audit record.

- [ ] **Step 6: Final build evidence and teardown**

Run:

```bash
npm test
npm run lint
git status --short
```

Expected: all checks pass and the working tree is clean. Stop the retained development server only after hosting succeeds. Return the deployed Sites URL as the primary deliverable.
