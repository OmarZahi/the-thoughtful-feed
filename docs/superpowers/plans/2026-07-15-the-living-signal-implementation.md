# The Living Signal Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-ready, motion-led homepage foundation for The Thoughtful Feed that transforms a responsive field of digital signals into a lesson, curriculum constellation, first-year targets, and clear school and partner pathways.

**Architecture:** Initialize the Sites vinext starter as a React/Next application and keep all essential content in semantic DOM elements. A pure scene-mapping module converts normalized scroll progress into seven named scenes; a focused client controller exposes scene state, while an optional canvas renders decorative signals. Lesson, pause, curriculum, and pathway interactions remain independent client components so the experience is meaningful without canvas, motion, pointer input, or JavaScript.

**Tech Stack:** Node.js `>=22.13.0`, vinext `0.0.50`, Next `16.2.6`, React `19.2.6`, TypeScript `5.9.3`, Tailwind CSS `4.2.1`, Vitest `4.1.10`, Testing Library `16.3.2`, jsdom `29.1.1`, and the Canvas 2D API. Do not add a motion, WebGL, or 3D library.

## Global Constraints

- Working name: **The Thoughtful Feed**.
- Tagline: **Helping young people live well online.**
- Hero statement: **Your attention is yours.**
- Public first-year targets: **five pilot schools and 500 students**; never present them as achieved results.
- Curriculum range: **grades 4–12**, grouped as grades 4–5, 6–8, and 9–12.
- Primary actions: **Bring it to your school** and **Fund the first 500**.
- No homepage interaction may persist or transmit visitor responses.
- Do not collect student data or add accounts, audio, personalization, live social content, or a game system.
- Essential copy and controls must remain ordinary HTML; canvas is decorative and `aria-hidden`.
- Every interaction must work by keyboard or have a complete semantic equivalent.
- `prefers-reduced-motion: reduce` must produce a complete static sequence.
- The page must remain readable without JavaScript and must not require a network request after initial load.
- This plan supersedes Tasks 1 and 2 of `2026-07-15-the-thoughtful-feed-implementation.md`. After it passes, continue the earlier plan from Task 3 for the remaining public routes and inquiry system.

---

## File Structure

### Application shell

- `app/layout.tsx` — metadata, fonts, shared header, and footer.
- `app/page.tsx` — server-rendered homepage entry.
- `app/globals.css` — design tokens, scene layout, motion, responsive rules, reduced-motion presentation, and focus behavior.
- `components/site-header.tsx` — stable navigation and school action.
- `components/site-footer.tsx` — quiet institutional close.

### Content

- `content/site.ts` — working name, navigation, and audience actions.
- `content/home.ts` — homepage narrative, lesson, capabilities, grade bands, and targets.
- `content/types.ts` — shared content types.

### Motion and interactions

- `lib/motion/scene-state.ts` — pure normalized progress-to-scene mapping.
- `lib/motion/signal-model.ts` — deterministic decorative-signal generation.
- `hooks/use-reduced-motion.ts` — shared preference subscription.
- `hooks/use-home-scene.ts` — scroll observer that returns scene state.
- `components/home/signal-field.tsx` — decorative Canvas 2D renderer.
- `components/home/attention-hero.tsx` — semantic hero and kinetic presentation hooks.
- `components/home/living-signal-story.tsx` — continuous scene container and progress output.
- `components/home/draggable-signal.tsx` — bounded optional pointer/touch play.
- `components/home/pause-experience.tsx` — hold/toggle slowdown demonstration.
- `components/home/lesson-scenario.tsx` — local response and feedback state.
- `components/home/curriculum-constellation.tsx` — grade-band and capability exploration.
- `components/home/first-500.tsx` — target model.
- `components/home/audience-pathways.tsx` — stable school and partner links.

### Tests

- `vitest.config.ts` — jsdom test configuration.
- `tests/setup.ts` — matchers, cleanup, and browser API stubs.
- `tests/home-content.test.ts` — copy and target contracts.
- `tests/scene-state.test.ts` — scene boundaries and progress clamping.
- `tests/signal-model.test.ts` — deterministic decorative model.
- `tests/home-hero.test.tsx` — semantic hero and stable calls to action.
- `tests/pause-experience.test.tsx` — pointer and keyboard pause states.
- `tests/lesson-scenario.test.tsx` — supportive response feedback.
- `tests/curriculum-constellation.test.tsx` — grade-band and capability selection.
- `tests/first-500-pathways.test.tsx` — target language and audience links.
- `tests/home-integration.test.tsx` — complete static and reduced-motion narrative.

---

### Task 1: Bootstrap the Sites Runtime and Test Harness

**Files:**
- Create through Sites initializer: application starter files.
- Modify: `package.json`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: the approved design and redesign specifications.
- Produces: `npm run dev`, `npm run build`, `npm run test:unit`, and the jsdom test environment used by every later task.

- [ ] **Step 1: Preserve documentation and initialize the Sites starter**

Run from the repository root:

```bash
mkdir -p /tmp/thoughtful-feed-living-signal
mv docs /tmp/thoughtful-feed-living-signal/docs
mv .superpowers /tmp/thoughtful-feed-living-signal/.superpowers
bash /Users/omarzahy/.codex/plugins/cache/openai-bundled/sites/0.1.27/scripts/init-site.sh "$PWD"
mv /tmp/thoughtful-feed-living-signal/docs ./docs
mv /tmp/thoughtful-feed-living-signal/.superpowers ./.superpowers
```

Expected: the starter creates `app/`, `package.json`, `node_modules/`, and `.openai/hosting.json`; both documentation directories are restored.

- [ ] **Step 2: Install the exact test dependencies**

Run:

```bash
npm install --save-dev vitest@4.1.10 jsdom@29.1.1 @testing-library/react@16.3.2 @testing-library/dom@10.4.1 @testing-library/jest-dom@6.9.1
npm pkg set scripts.test:unit="vitest run"
```

Expected: `package-lock.json` changes and `package.json` contains `"test:unit": "vitest run"`.

- [ ] **Step 3: Create the test configuration**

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
import { afterEach, vi } from "vitest";

afterEach(() => cleanup());

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserverStub as typeof ResizeObserver;
```

- [ ] **Step 4: Prove the harness runs**

Run:

```bash
npm run test:unit -- --passWithNoTests
```

Expected: PASS with no test files found.

- [ ] **Step 5: Ignore local visual-companion and build state**

Append these exact lines to `.gitignore` if absent:

```gitignore
.superpowers/
.next/
dist/
.wrangler/
```

- [ ] **Step 6: Commit the runtime foundation**

```bash
git add package.json package-lock.json vitest.config.ts tests/setup.ts .gitignore .openai app public
git commit -m "chore: bootstrap living signal site"
```

---

### Task 2: Define Homepage Content and Scene State

**Files:**
- Create: `content/types.ts`
- Create: `content/site.ts`
- Create: `content/home.ts`
- Create: `lib/motion/scene-state.ts`
- Test: `tests/home-content.test.ts`
- Test: `tests/scene-state.test.ts`

**Interfaces:**
- Produces: `siteMeta`, `primaryNavigation`, `audienceActions`, `homeContent`, `SceneId`, `SceneState`, and `getSceneState(progress: number): SceneState`.
- Consumes: no runtime modules.

- [ ] **Step 1: Write failing content and scene tests**

Create `tests/home-content.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { audienceActions } from "../content/site";
import { homeContent } from "../content/home";

describe("homepage content", () => {
  it("keeps goals and achievements unambiguous", () => {
    expect(homeContent.targets).toEqual([
      { value: 5, label: "pilot schools", qualifier: "first-year target" },
      { value: 500, label: "students", qualifier: "first-year target" },
    ]);
  });

  it("exposes both primary audience actions", () => {
    expect(audienceActions.map((action) => action.label)).toEqual([
      "Bring it to your school",
      "Fund the first 500",
    ]);
  });
});
```

Create `tests/scene-state.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getSceneState } from "../lib/motion/scene-state";

describe("getSceneState", () => {
  it.each([
    [-1, "attention", 0],
    [0.2, "noise", 0.4],
    [0.4, "pause", 0.8],
    [0.5, "lesson", 0.5],
    [0.65, "curriculum", 0.44],
    [0.82, "impact", 0.58],
    [1.5, "pathways", 1],
  ] as const)("maps %s to %s", (progress, id, expectedLocal) => {
    const state = getSceneState(progress);
    expect(state.id).toBe(id);
    expect(state.localProgress).toBeCloseTo(expectedLocal, 2);
    expect(state.progress).toBeGreaterThanOrEqual(0);
    expect(state.progress).toBeLessThanOrEqual(1);
  });
});
```

- [ ] **Step 2: Run the tests and confirm missing modules**

Run:

```bash
npm run test:unit -- tests/home-content.test.ts tests/scene-state.test.ts
```

Expected: FAIL because `content/home`, `content/site`, and `lib/motion/scene-state` do not exist.

- [ ] **Step 3: Implement the typed content contracts**

Create `content/types.ts`:

```ts
export type NavigationItem = { label: string; href: string };
export type AudienceAction = {
  audience: "school" | "partner";
  label: string;
  href: string;
  description: string;
};
export type GradeBand = "4–5" | "6–8" | "9–12";
export type Capability = {
  id: "habits" | "judgment" | "safety" | "literacy";
  title: string;
  summary: string;
  examples: Record<GradeBand, string>;
};
```

Create `content/site.ts`:

```ts
import type { AudienceAction, NavigationItem } from "./types";

export const siteMeta = {
  name: "The Thoughtful Feed",
  tagline: "Helping young people live well online.",
  description: "A grades 4–12 curriculum helping young people build healthier digital habits, judgment, safety, and media literacy.",
} as const;

export const primaryNavigation: NavigationItem[] = [
  { label: "Curriculum", href: "/curriculum" },
  { label: "For schools", href: "/schools" },
  { label: "Funders & partners", href: "/partners" },
  { label: "Impact", href: "/impact" },
  { label: "About", href: "/about" },
];

export const audienceActions: AudienceAction[] = [
  { audience: "school", label: "Bring it to your school", href: "/schools#inquiry", description: "Explore a pilot for your school or district." },
  { audience: "partner", label: "Fund the first 500", href: "/partners#inquiry", description: "Help build and evaluate the founding cohort." },
];
```

Create `content/home.ts`:

```ts
import type { Capability, GradeBand } from "./types";

export const homeContent = {
  hero: {
    eyebrow: "Helping young people live well online",
    title: "Your attention is yours.",
    body: "A blended grades 4–12 curriculum of classroom lessons and human-led workshops for healthier habits, stronger judgment, online safety, and media literacy.",
  },
  pausePrompts: ["What am I feeling?", "What is influencing me?", "What do I want to do next?"],
  lesson: {
    scenario: "A friend shares an embarrassing photo of another student and says, ‘Repost before they delete it.’ What do you do first?",
    choices: [
      { id: "amplify", label: "Repost it before it disappears", title: "Speed is part of the pressure.", feedback: "Urgency is a useful signal to slow down and check who could be harmed." },
      { id: "pause", label: "Pause, check consent, and do not amplify it", title: "A pause protects everyone involved.", feedback: "You checked consent, reduced harm, and chose instead of reacting." },
    ],
  },
  gradeBands: ["4–5", "6–8", "9–12"] as GradeBand[],
  capabilities: [
    { id: "habits", title: "Healthy digital habits", summary: "Notice patterns and build intentional routines.", examples: { "4–5": "Emotions, attention, and healthy routines", "6–8": "Boundaries, group chats, and peer pressure", "9–12": "Self-regulation and intentional technology use" } },
    { id: "judgment", title: "Digital judgment", summary: "Pause, assess context, and choose responsibly.", examples: { "4–5": "Online kindness and trusted adults", "6–8": "Identity, belonging, and online conflict", "9–12": "Digital reputation and online relationships" } },
    { id: "safety", title: "Online safety and well-being", summary: "Protect privacy, dignity, and personal well-being.", examples: { "4–5": "Privacy basics and asking for help", "6–8": "Boundaries and safer participation", "9–12": "Risk, consent, and healthy relationships" } },
    { id: "literacy", title: "Media and algorithmic literacy", summary: "Understand how information and influence travel.", examples: { "4–5": "Recognizing persuasive messages", "6–8": "Algorithms and misinformation", "9–12": "Persuasive design and civic media literacy" } },
  ] satisfies Capability[],
  targets: [
    { value: 5, label: "pilot schools", qualifier: "first-year target" },
    { value: 500, label: "students", qualifier: "first-year target" },
  ],
} as const;
```

- [ ] **Step 4: Implement pure scene mapping**

Create `lib/motion/scene-state.ts`:

```ts
export type SceneId = "attention" | "noise" | "pause" | "lesson" | "curriculum" | "impact" | "pathways";

export type SceneState = {
  id: SceneId;
  index: number;
  progress: number;
  localProgress: number;
};

const boundaries: Array<{ id: SceneId; start: number; end: number }> = [
  { id: "attention", start: 0, end: 0.14 },
  { id: "noise", start: 0.14, end: 0.29 },
  { id: "pause", start: 0.29, end: 0.43 },
  { id: "lesson", start: 0.43, end: 0.57 },
  { id: "curriculum", start: 0.57, end: 0.75 },
  { id: "impact", start: 0.75, end: 0.87 },
  { id: "pathways", start: 0.87, end: 1 },
];

export function getSceneState(input: number): SceneState {
  const progress = Math.min(1, Math.max(0, input));
  const index = Math.min(boundaries.length - 1, boundaries.findIndex((scene) => progress < scene.end));
  const scene = boundaries[index < 0 ? boundaries.length - 1 : index];
  const localProgress = Math.min(1, Math.max(0, (progress - scene.start) / (scene.end - scene.start)));
  return { id: scene.id, index: index < 0 ? boundaries.length - 1 : index, progress, localProgress };
}
```

- [ ] **Step 5: Run tests and commit**

Run:

```bash
npm run test:unit -- tests/home-content.test.ts tests/scene-state.test.ts
```

Expected: PASS.

```bash
git add content lib/motion tests/home-content.test.ts tests/scene-state.test.ts
git commit -m "feat: define living signal narrative"
```

---

### Task 3: Build the Semantic Shell and Attention Hero

**Files:**
- Create: `components/site-header.tsx`
- Create: `components/site-footer.tsx`
- Create: `components/home/attention-hero.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/home-hero.test.tsx`

**Interfaces:**
- Consumes: `siteMeta`, `primaryNavigation`, `audienceActions`, and `homeContent.hero`.
- Produces: `SiteHeader()`, `SiteFooter()`, and `AttentionHero()`; establishes `#main-content`, `.site-shell`, `.button`, `.scene`, and dark/light design tokens.

- [ ] **Step 1: Write the failing semantic hero test**

Create `tests/home-hero.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("attention hero", () => {
  it("states the mission and exposes stable actions", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { level: 1, name: "Your attention is yours." })).toBeVisible();
    expect(screen.getByText(/blended grades 4–12 curriculum/i)).toBeVisible();
    expect(screen.getByRole("link", { name: "Explore the curriculum" })).toHaveAttribute("href", "/curriculum");
    expect(screen.getByRole("link", { name: "Bring it to your school" })).toHaveAttribute("href", "/schools#inquiry");
  });
});
```

- [ ] **Step 2: Run the test and confirm it fails on starter content**

Run:

```bash
npm run test:unit -- tests/home-hero.test.tsx
```

Expected: FAIL because the required heading and links are absent.

- [ ] **Step 3: Implement header, footer, and hero**

Create `components/site-header.tsx`:

```tsx
import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteHeader() {
  return <header className="site-header">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="site-shell site-header__inner">
      <a className="brand" href="/" aria-label={`${siteMeta.name} home`}><span aria-hidden="true">●</span>{siteMeta.name}</a>
      <nav aria-label="Primary">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
      <details className="mobile-menu"><summary>Menu</summary><nav aria-label="Mobile">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></details>
      <a className="button button--signal" href={audienceActions[0].href}>{audienceActions[0].label}</a>
    </div>
  </header>;
}
```

Create `components/site-footer.tsx`:

```tsx
import { audienceActions, primaryNavigation, siteMeta } from "../content/site";

export function SiteFooter() {
  return <footer className="site-footer"><div className="site-shell site-footer__grid">
    <div><strong>{siteMeta.name}</strong><p>{siteMeta.tagline}</p></div>
    <nav aria-label="Footer">{primaryNavigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
    <div>{audienceActions.map((action) => <a key={action.href} href={action.href}>{action.label}</a>)}</div>
  </div></footer>;
}
```

Create `components/home/attention-hero.tsx`:

```tsx
import { homeContent } from "../../content/home";

export function AttentionHero() {
  return <section className="attention-hero scene" aria-labelledby="attention-title">
    <div className="site-shell attention-hero__content">
      <p className="eyebrow">{homeContent.hero.eyebrow}</p>
      <h1 id="attention-title" aria-label="Your attention is yours."><span>Your attention</span><em>is yours.</em></h1>
      <p className="attention-hero__body">{homeContent.hero.body}</p>
      <div className="attention-hero__actions">
        <a className="button button--light" href="/curriculum">Explore the curriculum</a>
        <a className="button button--signal" href="/schools#inquiry">Bring it to your school</a>
      </div>
    </div>
    <p className="scroll-cue" aria-hidden="true">Scroll to shape the signal <span>↓</span></p>
  </section>;
}
```

Replace `app/page.tsx`:

```tsx
import { AttentionHero } from "../components/home/attention-hero";

export default function HomePage() {
  return <main id="main-content"><AttentionHero /></main>;
}
```

- [ ] **Step 4: Implement the root layout and visual foundation**

Replace `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { siteMeta } from "../content/site";
import "./globals.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const serif = Newsreader({ variable: "--font-serif", subsets: ["latin"] });

export const metadata: Metadata = { title: siteMeta.name, description: siteMeta.description };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${sans.variable} ${serif.variable}`}><SiteHeader />{children}<SiteFooter /></body></html>;
}
```

Replace `app/globals.css` with:

```css
@import "tailwindcss";
:root{--midnight:#070713;--ink:#151329;--indigo:#21155f;--violet:#8c6cff;--coral:#ff765f;--mint:#aef2cf;--sun:#ffd86b;--sky:#91d7ff;--cream:#fff9eb;--paper:#fffdf7;--line:rgba(255,255,255,.18);--ease:cubic-bezier(.2,.8,.2,1)}
*{box-sizing:border-box}html{background:var(--midnight);scroll-behavior:smooth}body{margin:0;background:var(--midnight);color:white;font-family:var(--font-sans),sans-serif}a{color:inherit;text-decoration:none}.site-shell{width:min(1240px,calc(100% - 48px));margin-inline:auto}.skip-link{position:fixed;left:16px;top:12px;z-index:100;transform:translateY(-160%);background:var(--cream);color:var(--ink);padding:10px 14px}.skip-link:focus{transform:none}.site-header{position:fixed;inset:0 0 auto;z-index:50;background:linear-gradient(180deg,rgba(7,7,19,.82),transparent);backdrop-filter:blur(10px)}.site-header__inner{min-height:82px;display:flex;align-items:center;gap:28px}.brand{display:flex;gap:10px;align-items:center;font-weight:800}.brand span{color:var(--violet)}.site-header nav{display:flex;gap:22px;margin-left:auto;font-size:14px}.button{min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:0 22px;border:1px solid var(--line);border-radius:999px;font-weight:750;transition:transform .25s var(--ease),background .25s var(--ease)}.button:hover{transform:translateY(-2px)}.button:focus-visible,a:focus-visible,button:focus-visible{outline:3px solid var(--sun);outline-offset:4px}.button--signal{background:linear-gradient(135deg,var(--violet),#5c48f2)}.button--light{background:var(--cream);color:var(--ink)}.scene{min-height:100svh;position:relative;display:grid;align-items:center}.attention-hero{overflow:hidden;background:radial-gradient(circle at 70% 30%,rgba(140,108,255,.25),transparent 35%),radial-gradient(circle at 20% 70%,rgba(255,118,95,.12),transparent 32%),var(--midnight)}.attention-hero__content{position:relative;z-index:2;padding-block:150px 100px}.eyebrow{text-transform:uppercase;letter-spacing:.18em;font-size:12px;color:var(--mint);font-weight:800}.attention-hero h1{font-size:clamp(68px,11vw,168px);line-height:.78;letter-spacing:-.075em;margin:28px 0 38px;max-width:1100px}.attention-hero h1 span,.attention-hero h1 em{display:block}.attention-hero h1 em{font-family:var(--font-serif),serif;color:var(--cream);font-weight:500}.attention-hero__body{max-width:660px;color:rgba(255,255,255,.76);font-size:20px;line-height:1.55}.attention-hero__actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:32px}.scroll-cue{position:absolute;right:28px;bottom:24px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.58)}.site-footer{background:#05050c;border-top:1px solid var(--line);padding:52px 0;color:rgba(255,255,255,.72)}.site-footer__grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:48px}.site-footer nav,.site-footer__grid>div:last-child{display:grid;gap:10px}
@media(min-width:901px){.mobile-menu{display:none}}@media(max-width:900px){.site-header__inner>nav{display:none}.mobile-menu{margin-left:auto;position:relative}.mobile-menu summary{cursor:pointer;font-weight:750}.mobile-menu nav{position:absolute;right:0;top:42px;width:min(320px,calc(100vw - 28px));padding:22px;display:grid;gap:16px;background:var(--ink);border:1px solid var(--line);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35)}.site-header__inner>.button{margin-left:0}.attention-hero h1{font-size:clamp(64px,18vw,116px)}.site-footer__grid{grid-template-columns:1fr}}
@media(max-width:560px){.site-shell{width:min(100% - 28px,1240px)}.site-header__inner{min-height:70px}.brand{font-size:14px}.site-header__inner>.button{min-height:42px;padding:0 14px;font-size:12px}.attention-hero__content{padding-top:125px}.attention-hero__body{font-size:17px}.scroll-cue{display:none}}
```

- [ ] **Step 5: Run the hero test and commit**

Run:

```bash
npm run test:unit -- tests/home-hero.test.tsx
```

Expected: PASS.

```bash
git add app components/site-header.tsx components/site-footer.tsx components/home/attention-hero.tsx tests/home-hero.test.tsx
git commit -m "feat: add cinematic attention hero"
```

---

### Task 4: Add the Decorative Living Signal Field

**Files:**
- Create: `lib/motion/signal-model.ts`
- Create: `components/home/signal-field.tsx`
- Modify: `components/home/attention-hero.tsx`
- Modify: `app/globals.css`
- Modify: `tests/setup.ts`
- Test: `tests/signal-model.test.ts`

**Interfaces:**
- Produces: `Signal`, `buildSignals(count: number, seed: number): Signal[]`, and `SignalField({ intensity, paused })`.
- Consumes: the hero's positioned scene container.

- [ ] **Step 1: Write a failing deterministic-model test**

Create `tests/signal-model.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildSignals } from "../lib/motion/signal-model";

describe("buildSignals", () => {
  it("is deterministic and keeps every signal normalized", () => {
    const first = buildSignals(24, 17);
    expect(first).toEqual(buildSignals(24, 17));
    expect(first).toHaveLength(24);
    for (const signal of first) {
      expect(signal.x).toBeGreaterThanOrEqual(0);
      expect(signal.x).toBeLessThanOrEqual(1);
      expect(signal.y).toBeGreaterThanOrEqual(0);
      expect(signal.y).toBeLessThanOrEqual(1);
      expect(signal.depth).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run the test and confirm the missing module**

Run `npm run test:unit -- tests/signal-model.test.ts`.

Expected: FAIL because `lib/motion/signal-model` does not exist.

- [ ] **Step 3: Implement the model**

Create `lib/motion/signal-model.ts`:

```ts
export type Signal = { x: number; y: number; radius: number; depth: number; speed: number; hue: number; phase: number };

function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function buildSignals(count: number, seed: number): Signal[] {
  const next = random(seed);
  return Array.from({ length: count }, () => ({
    x: next(), y: next(), radius: 2 + next() * 8, depth: .35 + next() * .9,
    speed: .2 + next() * .5, hue: [258, 9, 151, 45, 201][Math.floor(next() * 5)], phase: next() * Math.PI * 2,
  }));
}
```

- [ ] **Step 4: Implement the canvas renderer**

First append a deterministic canvas and animation-frame stub to `tests/setup.ts` so component tests do not depend on a browser renderer:

```ts
const canvasContext = {
  setTransform: vi.fn(), clearRect: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), fill: vi.fn(),
  shadowBlur: 0, shadowColor: "", fillStyle: "",
};
HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(canvasContext) as typeof HTMLCanvasElement.prototype.getContext;
global.requestAnimationFrame = vi.fn().mockReturnValue(1);
global.cancelAnimationFrame = vi.fn();
```

Create `components/home/signal-field.tsx`:

```tsx
"use client";
import { useEffect, useRef } from "react";
import { buildSignals } from "../../lib/motion/signal-model";

export function SignalField({ intensity = 1, paused = false }: { intensity?: number; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: .5, y: .5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const signals = buildSignals(matchMedia("(max-width: 700px)").matches ? 28 : 54, 17);
    let frame = 0;
    let started = performance.now();
    const resize = () => { const ratio = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0); };
    const move = (event: PointerEvent) => { pointer.current = { x: event.clientX / innerWidth, y: event.clientY / innerHeight }; };
    const draw = (now: number) => {
      const width = canvas.clientWidth; const height = canvas.clientHeight; const time = (now - started) / 1000;
      context.clearRect(0, 0, width, height);
      for (const signal of signals) {
        const motion = paused ? 0 : time * signal.speed * intensity;
        const px = (signal.x + Math.sin(motion + signal.phase) * .035 + (pointer.current.x - .5) * .025 * signal.depth) * width;
        const py = (signal.y + Math.cos(motion * .8 + signal.phase) * .04 + (pointer.current.y - .5) * .025 * signal.depth) * height;
        const radius = signal.radius * signal.depth;
        context.beginPath(); context.arc(px, py, radius, 0, Math.PI * 2);
        context.shadowBlur = 18 * signal.depth; context.shadowColor = `hsla(${signal.hue},90%,70%,.7)`;
        context.fillStyle = `hsla(${signal.hue},90%,70%,${.25 + signal.depth * .42})`; context.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    resize(); addEventListener("resize", resize); addEventListener("pointermove", move, { passive: true }); frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", resize); removeEventListener("pointermove", move); };
  }, [intensity, paused]);

  return <canvas ref={canvasRef} className="signal-field" aria-hidden="true" />;
}
```

Insert `<SignalField />` as the first child of `AttentionHero` and import it from `./signal-field`.

Add to `app/globals.css`:

```css
.signal-field{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}.attention-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,7,19,.55),transparent 70%);pointer-events:none}.attention-hero__content{position:relative;z-index:2}
```

- [ ] **Step 5: Run tests and commit**

Run `npm run test:unit -- tests/signal-model.test.ts tests/home-hero.test.tsx`.

Expected: PASS.

```bash
git add lib/motion/signal-model.ts components/home/signal-field.tsx components/home/attention-hero.tsx app/globals.css tests/setup.ts tests/signal-model.test.ts
git commit -m "feat: animate the living signal field"
```

---

### Task 5: Build the Continuous Noise-to-Pause Story

**Files:**
- Create: `hooks/use-reduced-motion.ts`
- Create: `hooks/use-home-scene.ts`
- Create: `components/home/living-signal-story.tsx`
- Create: `components/home/draggable-signal.tsx`
- Create: `components/home/pause-experience.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Test: `tests/pause-experience.test.tsx`

**Interfaces:**
- Produces: `useReducedMotion()`, `useHomeScene(ref)`, `LivingSignalStory()`, `DraggableSignal`, and `PauseExperience()`.
- Consumes: `getSceneState`, `homeContent.pausePrompts`, and `SignalField`.

- [ ] **Step 1: Write the failing pause test**

Create `tests/pause-experience.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PauseExperience } from "../components/home/pause-experience";

describe("pause experience", () => {
  it("supports a persistent keyboard-operable pause state", () => {
    render(<PauseExperience />);
    const control = screen.getByRole("button", { name: "Pause the feed" });
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("What am I feeling?")).toBeVisible();
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-pressed", "false");
  });
});
```

- [ ] **Step 2: Run the test and confirm the missing component**

Run `npm run test:unit -- tests/pause-experience.test.tsx`.

Expected: FAIL because `PauseExperience` does not exist.

- [ ] **Step 3: Implement shared motion hooks**

Create `hooks/use-reduced-motion.ts`:

```ts
"use client";
import { useEffect, useState } from "react";
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { const query = matchMedia("(prefers-reduced-motion: reduce)"); const update = () => setReduced(query.matches); update(); query.addEventListener("change", update); return () => query.removeEventListener("change", update); }, []);
  return reduced;
}
```

Create `hooks/use-home-scene.ts`:

```ts
"use client";
import { RefObject, useEffect, useState } from "react";
import { getSceneState, type SceneState } from "../lib/motion/scene-state";
export function useHomeScene(ref: RefObject<HTMLElement | null>): SceneState {
  const [state, setState] = useState(() => getSceneState(0));
  useEffect(() => { const update = () => { const node = ref.current; if (!node) return; const rect = node.getBoundingClientRect(); const distance = Math.max(1, node.offsetHeight - innerHeight); setState(getSceneState(-rect.top / distance)); }; update(); addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); return () => { removeEventListener("scroll", update); removeEventListener("resize", update); }; }, [ref]);
  return state;
}
```

- [ ] **Step 4: Implement optional drag and the pause control**

Create `components/home/draggable-signal.tsx`:

```tsx
"use client";
import { PointerEvent, useState } from "react";
export function DraggableSignal({ label, tone }: { label: string; tone: string }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const start = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); setOrigin({ x: event.clientX - offset.x, y: event.clientY - offset.y }); };
  const move = (event: PointerEvent<HTMLDivElement>) => { if (!origin) return; setOffset({ x: Math.max(-120, Math.min(120, event.clientX - origin.x)), y: Math.max(-90, Math.min(90, event.clientY - origin.y)) }); };
  const end = () => { setOrigin(null); setOffset({ x: 0, y: 0 }); };
  return <div aria-hidden="true" className="draggable-signal" data-tone={tone} style={{ transform: `translate3d(${offset.x}px,${offset.y}px,0)` }} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>{label}</div>;
}
```

Create `components/home/pause-experience.tsx`:

```tsx
"use client";
import { useState } from "react";
import { homeContent } from "../../content/home";
export function PauseExperience({ onPauseChange = () => {} }: { onPauseChange?: (paused: boolean) => void }) {
  const [paused, setPaused] = useState(false);
  const changePaused = (value: boolean) => { setPaused(value); onPauseChange(value); };
  return <section className="pause-experience" data-paused={paused} aria-labelledby="pause-title">
    <p className="eyebrow">Create space</p><h2 id="pause-title">Make room for a choice.</h2>
    <button className="pause-control" type="button" aria-pressed={paused}
      onPointerDown={() => changePaused(true)} onPointerUp={() => changePaused(false)} onPointerCancel={() => changePaused(false)}
      onClick={(event) => { if (event.detail === 0) changePaused(!paused); }}>
      {paused ? "Let the feed move" : "Pause the feed"}
    </button>
    <div className="pause-prompts">{homeContent.pausePrompts.map((prompt) => <p key={prompt}>{prompt}</p>)}</div>
  </section>;
}
```

- [ ] **Step 5: Implement the continuous story container**

Create `components/home/living-signal-story.tsx`:

```tsx
"use client";
import { useRef, useState } from "react";
import { useHomeScene } from "../../hooks/use-home-scene";
import { useReducedMotion } from "../../hooks/use-reduced-motion";
import { DraggableSignal } from "./draggable-signal";
import { PauseExperience } from "./pause-experience";
import { SignalField } from "./signal-field";

export function LivingSignalStory({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null); const state = useHomeScene(ref); const reduced = useReducedMotion();
  const [heldPaused, setHeldPaused] = useState(false);
  return <section ref={ref} className="living-story" data-scene={state.id} data-reduced-motion={reduced} aria-label="From digital noise to intentional choice">
    <div className="living-story__sticky">
      <SignalField intensity={state.id === "noise" ? 2 : state.id === "pause" ? .25 : .45} paused={heldPaused || reduced}/>
      <div className="noise-scene" aria-labelledby="noise-title"><p className="eyebrow">Feel the noise</p><h2 id="noise-title">What is this asking from me?</h2><div className="noise-signals"><DraggableSignal label="Keep scrolling" tone="violet"/><DraggableSignal label="Everyone saw it" tone="coral"/><DraggableSignal label="Reply now" tone="sun"/></div></div>
      <PauseExperience onPauseChange={setHeldPaused}/>
      <div className="story-progress" aria-hidden="true"><span style={{ transform: `scaleX(${state.progress})` }}/></div>
      {children}
    </div>
  </section>;
}
```

Update `app/page.tsx` to wrap the later-scene slot:

```tsx
import { AttentionHero } from "../components/home/attention-hero";
import { LivingSignalStory } from "../components/home/living-signal-story";
export default function HomePage() { return <main id="main-content"><AttentionHero /><LivingSignalStory><div /></LivingSignalStory></main>; }
```

Add the exact scene rules to `app/globals.css`:

```css
.living-story{height:650svh;position:relative;background:var(--midnight)}.living-story__sticky{position:sticky;top:0;min-height:100svh;overflow:hidden;display:grid;place-items:center}.noise-scene,.pause-experience{position:absolute;width:min(960px,calc(100% - 48px));transition:opacity .55s var(--ease),transform .7s var(--ease)}.noise-scene h2,.pause-experience h2{font-size:clamp(54px,8vw,118px);line-height:.88;letter-spacing:-.065em;max-width:900px}.noise-signals{position:absolute;inset:-80px -40px}.draggable-signal{position:absolute;padding:14px 18px;border:1px solid var(--line);border-radius:999px;background:rgba(140,108,255,.18);backdrop-filter:blur(12px);box-shadow:0 0 32px rgba(140,108,255,.2);cursor:grab;touch-action:none;transition:transform .5s var(--ease)}.draggable-signal:nth-child(1){right:8%;top:12%}.draggable-signal:nth-child(2){left:2%;top:58%;background:rgba(255,118,95,.18)}.draggable-signal:nth-child(3){right:19%;top:78%;background:rgba(255,216,107,.14)}.pause-experience{opacity:0;transform:scale(.92);text-align:center}.pause-control{width:170px;height:170px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:radial-gradient(circle at 35% 30%,var(--mint),var(--violet));color:var(--ink);font-weight:850;cursor:pointer}.pause-prompts{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:28px}.pause-prompts p{padding:12px 16px;border:1px solid var(--line);border-radius:999px;opacity:.45}.pause-experience[data-paused=true] .pause-prompts p{opacity:1}.living-story[data-scene=pause] .noise-scene{opacity:0;transform:scale(1.12);pointer-events:none}.living-story[data-scene=pause] .pause-experience{opacity:1;transform:none}.living-story[data-scene=lesson] .noise-scene,.living-story[data-scene=lesson] .pause-experience,.living-story[data-scene=curriculum] .noise-scene,.living-story[data-scene=curriculum] .pause-experience,.living-story[data-scene=impact] .noise-scene,.living-story[data-scene=impact] .pause-experience,.living-story[data-scene=pathways] .noise-scene,.living-story[data-scene=pathways] .pause-experience{opacity:0;pointer-events:none}.story-progress{position:absolute;left:24px;right:24px;bottom:20px;height:2px;background:rgba(255,255,255,.1)}.story-progress span{display:block;height:100%;background:linear-gradient(90deg,var(--violet),var(--mint));transform-origin:left}
body:has(.living-story[data-scene=noise],.living-story[data-scene=pause],.living-story[data-scene=lesson],.living-story[data-scene=curriculum],.living-story[data-scene=impact],.living-story[data-scene=pathways]) .site-header{background:rgba(7,7,19,.9);border-bottom:1px solid var(--line)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.living-story{height:auto}.living-story__sticky{position:relative;display:block;overflow:visible}.noise-scene,.pause-experience{position:relative;opacity:1!important;transform:none!important;min-height:80svh;display:grid;align-content:center;margin:auto}.draggable-signal{display:none}.story-progress{display:none}}
```

- [ ] **Step 6: Run the tests and commit**

Run `npm run test:unit -- tests/pause-experience.test.tsx tests/scene-state.test.ts`.

Expected: PASS.

```bash
git add hooks components/home app/page.tsx app/globals.css tests/pause-experience.test.tsx
git commit -m "feat: transform noise into an interactive pause"
```

---

### Task 6: Add the Lesson and Curriculum Constellation

**Files:**
- Create: `components/home/lesson-scenario.tsx`
- Create: `components/home/curriculum-constellation.tsx`
- Modify: `components/home/living-signal-story.tsx`
- Modify: `app/globals.css`
- Test: `tests/lesson-scenario.test.tsx`
- Test: `tests/curriculum-constellation.test.tsx`

**Interfaces:**
- Produces: `LessonScenario()` and `CurriculumConstellation()`.
- Consumes: `homeContent.lesson`, `homeContent.gradeBands`, and `homeContent.capabilities`.

- [ ] **Step 1: Write failing interaction tests**

Create `tests/lesson-scenario.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonScenario } from "../components/home/lesson-scenario";
describe("lesson scenario", () => { it("teaches without grading the visitor", () => { render(<LessonScenario />); fireEvent.click(screen.getByRole("button", { name: /pause, check consent/i })); expect(screen.getByText("A pause protects everyone involved.")).toBeVisible(); expect(screen.queryByText(/score|correct|incorrect/i)).not.toBeInTheDocument(); }); });
```

Create `tests/curriculum-constellation.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
describe("curriculum constellation", () => { it("changes examples by grade band and capability", () => { render(<CurriculumConstellation />); fireEvent.click(screen.getByRole("tab", { name: "Grades 9–12" })); fireEvent.click(screen.getByRole("button", { name: "Media and algorithmic literacy" })); expect(screen.getByText("Persuasive design and civic media literacy")).toBeVisible(); }); });
```

- [ ] **Step 2: Run tests and confirm both modules are missing**

Run `npm run test:unit -- tests/lesson-scenario.test.tsx tests/curriculum-constellation.test.tsx`.

Expected: FAIL because both components do not exist.

- [ ] **Step 3: Implement the lesson**

Create `components/home/lesson-scenario.tsx`:

```tsx
"use client";
import { useState } from "react";
import { homeContent } from "../../content/home";
export function LessonScenario() {
  const [choice, setChoice] = useState<(typeof homeContent.lesson.choices)[number] | null>(null);
  return <section className="lesson-scene" aria-labelledby="lesson-title"><div className="lesson-card"><p className="eyebrow">Try a lesson</p><h2 id="lesson-title">Practice the pause before the pressure.</h2><p className="lesson-question">{homeContent.lesson.scenario}</p><div className="lesson-choices">{homeContent.lesson.choices.map((item) => <button type="button" key={item.id} aria-pressed={choice?.id === item.id} onClick={() => setChoice(item)}>{item.label}</button>)}</div><div className="lesson-feedback" aria-live="polite">{choice ? <><strong>{choice.title}</strong><p>{choice.feedback}</p></> : <p>Choose a response to see how the curriculum teaches practical judgment.</p>}</div></div></section>;
}
```

- [ ] **Step 4: Implement the curriculum constellation**

Create `components/home/curriculum-constellation.tsx`:

```tsx
"use client";
import { useState } from "react";
import { homeContent } from "../../content/home";
import type { GradeBand } from "../../content/types";
export function CurriculumConstellation() {
  const [band, setBand] = useState<GradeBand>("4–5"); const [capability, setCapability] = useState(homeContent.capabilities[0]);
  return <section className="curriculum-scene" aria-labelledby="curriculum-title"><div className="curriculum-copy"><p className="eyebrow">See the system</p><h2 id="curriculum-title">Four capabilities for life online.</h2><div role="tablist" aria-label="Grade bands">{homeContent.gradeBands.map((item) => <button key={item} role="tab" aria-selected={band === item} onClick={() => setBand(item)}>Grades {item}</button>)}</div><p className="capability-example"><strong>{capability.title}</strong><span>{capability.examples[band]}</span></p></div><div className="constellation" aria-label="Curriculum capabilities">{homeContent.capabilities.map((item) => <button key={item.id} type="button" aria-pressed={capability.id === item.id} onClick={() => setCapability(item)} onFocus={() => setCapability(item)} onMouseEnter={() => setCapability(item)}><span>{item.title}</span><small>{item.summary}</small></button>)}</div><a className="button button--light" href="/curriculum">Explore the complete curriculum</a></section>;
}
```

- [ ] **Step 5: Mount both scenes and add visual states**

Replace `app/page.tsx` so scene content stays independent from the controller:

```tsx
import { AttentionHero } from "../components/home/attention-hero";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { LessonScenario } from "../components/home/lesson-scenario";
import { LivingSignalStory } from "../components/home/living-signal-story";
export default function HomePage() { return <main id="main-content"><AttentionHero/><LivingSignalStory><LessonScenario/><CurriculumConstellation/></LivingSignalStory></main>; }
```

Add to `app/globals.css`:

```css
.lesson-scene,.curriculum-scene{position:absolute;width:min(1120px,calc(100% - 48px));opacity:0;transform:translateY(40px) scale(.96);pointer-events:none;transition:opacity .55s var(--ease),transform .7s var(--ease)}.living-story[data-scene=lesson] .lesson-scene,.living-story[data-scene=curriculum] .curriculum-scene{opacity:1;transform:none;pointer-events:auto}.lesson-card{max-width:900px;margin:auto;background:var(--cream);color:var(--ink);border-radius:38px;padding:clamp(28px,5vw,64px);box-shadow:0 40px 100px rgba(0,0,0,.35)}.lesson-card h2,.curriculum-scene h2{font-size:clamp(44px,6vw,82px);line-height:.95;letter-spacing:-.055em}.lesson-question{font-family:var(--font-serif),serif;font-size:clamp(22px,3vw,34px)}.lesson-choices{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lesson-choices button,.constellation button,[role=tab]{border:1px solid rgba(21,19,41,.2);border-radius:18px;background:white;padding:18px;text-align:left;font:inherit;cursor:pointer}.lesson-choices button[aria-pressed=true]{background:var(--mint)}.lesson-feedback{min-height:88px;margin-top:16px;padding:18px;border-radius:18px;background:rgba(140,108,255,.1)}.curriculum-scene{display:grid;grid-template-columns:.9fr 1.1fr;gap:50px;align-items:center}.curriculum-copy [role=tablist]{display:flex;gap:8px;flex-wrap:wrap}.curriculum-copy [role=tab]{color:white;background:transparent;border-color:var(--line);padding:10px 14px}.curriculum-copy [role=tab][aria-selected=true]{background:var(--cream);color:var(--ink)}.capability-example span{display:block;color:var(--mint);margin-top:7px}.constellation{min-height:480px;position:relative}.constellation button{position:absolute;width:210px;min-height:150px;border-radius:50%;background:rgba(140,108,255,.13);border-color:var(--line);color:white;text-align:center;backdrop-filter:blur(12px)}.constellation button:nth-child(1){left:3%;top:7%}.constellation button:nth-child(2){right:2%;top:2%}.constellation button:nth-child(3){left:16%;bottom:3%}.constellation button:nth-child(4){right:4%;bottom:9%}.constellation button[aria-pressed=true]{background:linear-gradient(135deg,var(--violet),rgba(174,242,207,.45));transform:scale(1.08)}.constellation small{display:block;margin-top:8px;color:rgba(255,255,255,.68)}
@media(max-width:760px){.lesson-choices,.curriculum-scene{grid-template-columns:1fr}.constellation{min-height:360px}.constellation button{width:150px;min-height:120px;font-size:12px}.constellation small{display:none}}
@media(prefers-reduced-motion:reduce){.lesson-scene,.curriculum-scene{position:relative;opacity:1!important;transform:none!important;pointer-events:auto;min-height:auto;padding:90px 0}.curriculum-scene{display:grid}}
```

- [ ] **Step 6: Run tests and commit**

Run `npm run test:unit -- tests/lesson-scenario.test.tsx tests/curriculum-constellation.test.tsx`.

Expected: PASS.

```bash
git add app/page.tsx components/home app/globals.css tests/lesson-scenario.test.tsx tests/curriculum-constellation.test.tsx
git commit -m "feat: turn signals into a lesson and curriculum"
```

---

### Task 7: Resolve the Story into Targets and Audience Pathways

**Files:**
- Create: `components/home/first-500.tsx`
- Create: `components/home/audience-pathways.tsx`
- Modify: `components/home/living-signal-story.tsx`
- Modify: `app/globals.css`
- Test: `tests/first-500-pathways.test.tsx`

**Interfaces:**
- Produces: `First500()` and `AudiencePathways()`.
- Consumes: `homeContent.targets` and `audienceActions`.

- [ ] **Step 1: Write the failing target and pathway test**

Create `tests/first-500-pathways.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { First500 } from "../components/home/first-500";
import { AudiencePathways } from "../components/home/audience-pathways";
describe("first 500 and pathways", () => { it("labels targets and keeps both routes stable", () => { render(<><First500/><AudiencePathways/></>); expect(screen.getAllByText("first-year target")).toHaveLength(2); expect(screen.getByRole("link", { name: /bring it to your school/i })).toHaveAttribute("href", "/schools#inquiry"); expect(screen.getByRole("link", { name: /fund the first 500/i })).toHaveAttribute("href", "/partners#inquiry"); }); });
```

- [ ] **Step 2: Run the test and confirm both modules are missing**

Run `npm run test:unit -- tests/first-500-pathways.test.tsx`.

Expected: FAIL because both components do not exist.

- [ ] **Step 3: Implement targets and audience links**

Create `components/home/first-500.tsx`:

```tsx
import { homeContent } from "../../content/home";
export function First500() { return <section className="impact-scene" aria-labelledby="impact-title"><p className="eyebrow">Start focused. Learn deeply.</p><h2 id="impact-title">The first signal becomes a responsible path to 500.</h2><div className="founding-path" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index}/>) }<i>500</i></div><div className="target-orbit">{homeContent.targets.map((target) => <article key={target.label}><span className="target-value">{target.value}</span><h3>{target.label}</h3><p>{target.qualifier}</p></article>)}</div><p className="impact-note">One founding cohort, honest feedback, curriculum refinement, then responsible growth.</p></section>; }
```

Create `components/home/audience-pathways.tsx`:

```tsx
import { audienceActions } from "../../content/site";
export function AudiencePathways() { return <section className="pathway-scene" aria-labelledby="pathway-title"><p className="eyebrow">Choose the next signal</p><h2 id="pathway-title">Help young people live well online.</h2><div className="pathway-grid">{audienceActions.map((action) => <a key={action.audience} className={`pathway pathway--${action.audience}`} href={action.href}><span>For {action.audience === "school" ? "schools" : "funders & partners"}</span><strong>{action.label}</strong><p>{action.description}</p><i aria-hidden="true">↗</i></a>)}</div></section>; }
```

- [ ] **Step 4: Mount the closing scenes and style them**

Replace `app/page.tsx` with the complete composition available at this point:

```tsx
import { AttentionHero } from "../components/home/attention-hero";
import { AudiencePathways } from "../components/home/audience-pathways";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { First500 } from "../components/home/first-500";
import { LessonScenario } from "../components/home/lesson-scenario";
import { LivingSignalStory } from "../components/home/living-signal-story";
export default function HomePage() { return <main id="main-content"><AttentionHero/><LivingSignalStory><LessonScenario/><CurriculumConstellation/><First500/><AudiencePathways/></LivingSignalStory></main>; }
```

Add to `app/globals.css`:

```css
.impact-scene,.pathway-scene{position:absolute;width:min(1120px,calc(100% - 48px));opacity:0;transform:translateY(45px) scale(.96);pointer-events:none;transition:opacity .55s var(--ease),transform .7s var(--ease)}.living-story[data-scene=impact] .impact-scene,.living-story[data-scene=pathways] .pathway-scene{opacity:1;transform:none;pointer-events:auto}.impact-scene h2,.pathway-scene h2{font-size:clamp(48px,7vw,96px);line-height:.9;letter-spacing:-.06em;max-width:1000px}.founding-path{height:120px;display:flex;align-items:center;justify-content:center;gap:clamp(18px,4vw,58px);position:relative}.founding-path:before{content:"";position:absolute;left:12%;right:12%;top:50%;border-top:1px solid rgba(174,242,207,.45)}.founding-path span{width:22px;height:22px;border-radius:50%;background:var(--mint);box-shadow:0 0 30px rgba(174,242,207,.55);position:relative}.founding-path i{width:68px;height:68px;border-radius:50%;display:grid;place-items:center;background:var(--violet);font-style:normal;font-weight:850;position:relative}.target-orbit{display:grid;grid-template-columns:1fr 1fr;gap:18px}.target-orbit article{padding:28px;border:1px solid var(--line);border-radius:32px;background:rgba(255,255,255,.05)}.target-value{font-size:clamp(70px,10vw,130px);line-height:.8;font-weight:850;color:var(--mint)}.target-orbit h3{font-family:var(--font-serif),serif;font-size:28px;margin:18px 0 4px}.target-orbit p,.impact-note{color:rgba(255,255,255,.62)}.pathway-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:42px}.pathway{min-height:270px;border:1px solid var(--line);border-radius:36px;padding:32px;display:flex;flex-direction:column;position:relative;overflow:hidden;transition:transform .3s var(--ease),border-color .3s var(--ease)}.pathway:hover{transform:translateY(-7px);border-color:rgba(255,255,255,.5)}.pathway--school{background:radial-gradient(circle at 90% 10%,rgba(174,242,207,.35),transparent 45%),rgba(255,255,255,.06)}.pathway--partner{background:radial-gradient(circle at 90% 10%,rgba(255,118,95,.35),transparent 45%),rgba(255,255,255,.06)}.pathway strong{font-size:clamp(30px,4vw,52px);line-height:1;margin-top:auto}.pathway p{color:rgba(255,255,255,.68);max-width:360px}.pathway i{position:absolute;right:25px;top:23px;font-size:30px}
@media(max-width:700px){.target-orbit,.pathway-grid{grid-template-columns:1fr}.pathway{min-height:210px}}
@media(prefers-reduced-motion:reduce){.impact-scene,.pathway-scene{position:relative;opacity:1!important;transform:none!important;pointer-events:auto;padding:90px 0}}
```

- [ ] **Step 5: Run tests and commit**

Run `npm run test:unit -- tests/first-500-pathways.test.tsx tests/home-content.test.ts`.

Expected: PASS.

```bash
git add app/page.tsx components/home app/globals.css tests/first-500-pathways.test.tsx
git commit -m "feat: connect targets to audience pathways"
```

---

### Task 8: Verify Static, Reduced-Motion, Responsive, and Production Behavior

**Files:**
- Modify: `app/layout.tsx`
- Modify: `components/home/living-signal-story.tsx`
- Modify: `app/globals.css`
- Modify: `tests/setup.ts`
- Create: `tests/home-integration.test.tsx`
- Modify: `package.json`

**Interfaces:**
- Consumes: every homepage component and global constraint.
- Produces: a verified homepage foundation ready for the remaining routes in the full-site plan.

- [ ] **Step 1: Write the integration test**

Create `tests/home-integration.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";
describe("living signal homepage", () => {
  it("renders the complete story in semantic order", () => {
    render(<HomePage/>);
    for (const name of [
      "Your attention is yours.", "What is this asking from me?", "Make room for a choice.",
      "Practice the pause before the pressure.", "Four capabilities for life online.",
      "The first signal becomes a responsible path to 500.", "Help young people live well online.",
    ]) expect(screen.getByRole("heading", { name })).toBeVisible();
    expect(screen.getAllByText("first-year target")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Explore the complete curriculum" })).toHaveAttribute("href", "/curriculum");
  });
});
```

- [ ] **Step 2: Mount the final story composition**

Replace `app/page.tsx` with:

```tsx
import { AttentionHero } from "../components/home/attention-hero";
import { AudiencePathways } from "../components/home/audience-pathways";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { First500 } from "../components/home/first-500";
import { LessonScenario } from "../components/home/lesson-scenario";
import { LivingSignalStory } from "../components/home/living-signal-story";
export default function HomePage() { return <main id="main-content"><AttentionHero/><LivingSignalStory><LessonScenario/><CurriculumConstellation/><First500/><AudiencePathways/></LivingSignalStory></main>; }
```

Keep the Task 5 `LivingSignalStory` contract unchanged: it renders `{children}` after `PauseExperience` and does not import the four scene-content components. This keeps the controller independent from scene content.

- [ ] **Step 3: Add no-JavaScript and reduced-motion completion rules**

Modify `app/layout.tsx` so the body includes this fallback immediately after `<SiteHeader />`:

```tsx
<noscript><style>{`.living-story{height:auto!important}.living-story__sticky{position:relative!important;display:block!important;overflow:visible!important}.noise-scene,.pause-experience,.lesson-scene,.curriculum-scene,.impact-scene,.pathway-scene{position:relative!important;opacity:1!important;transform:none!important;pointer-events:auto!important;min-height:auto!important;padding:90px 0!important;margin:auto!important}.story-progress,.signal-field,.draggable-signal{display:none!important}`}</style></noscript>
```

Add to `app/globals.css`:

```css
@media(prefers-reduced-motion:reduce){*,:before,:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}.signal-field{display:none}.attention-hero:before{content:"";position:absolute;inset:8% 5%;background:radial-gradient(circle at 25% 30%,rgba(140,108,255,.24),transparent 25%),radial-gradient(circle at 70% 65%,rgba(174,242,207,.16),transparent 24%);pointer-events:none}}
@media(max-width:420px){.attention-hero h1{font-size:56px}.noise-scene h2,.pause-experience h2,.lesson-card h2,.curriculum-scene h2,.impact-scene h2,.pathway-scene h2{font-size:43px}.living-story__sticky{min-height:100dvh}.pause-control{width:132px;height:132px}.lesson-card{border-radius:24px}.target-value{font-size:68px}}
```

Because `app/page.tsx` server-renders all components and the `noscript` rules restore normal document flow, the no-JavaScript document shows every heading, target, and link. Client-only controls remain visible but nonessential.

- [ ] **Step 4: Run unit tests, lint, and build**

Run:

```bash
npm run test:unit
npm run lint
npm run build
```

Expected: all tests PASS, lint exits 0, and vinext emits a successful Cloudflare-compatible build.

- [ ] **Step 5: Start the preview and perform the manual matrix**

Run `npm run dev`, keep the process alive, and open the exact Local URL printed by the server. Verify:

- At 1440×900: seven scenes transition in order; drag signals return to orbit; both primary links remain visible before scrolling.
- At 390×844: copy does not clip; lesson choices and pathways stack; constellation controls remain tappable.
- With keyboard only: skip link, header links, pause toggle, lesson choices, grade tabs, capabilities, and pathways receive visible focus in logical order.
- With reduced motion enabled: all scenes appear as a static vertical sequence; canvas and drag objects are absent.
- With JavaScript disabled: mission, four capabilities, two targets, and both audience pathways remain in source order.
- In the browser performance panel: no continuously growing event listeners, no long task above 100 ms during ordinary scrolling, and no layout shift caused by the canvas.

- [ ] **Step 6: Run the full verification once more and commit**

Run:

```bash
npm run test:unit
npm run lint
npm run build
git status --short
```

Expected: tests, lint, and build PASS; status lists only the intended Task 8 files.

```bash
git add app/layout.tsx app/page.tsx app/globals.css components/home/living-signal-story.tsx tests/setup.ts tests/home-integration.test.tsx package.json package-lock.json
git commit -m "feat: complete the living signal homepage"
```

---

## Continuation Point

After Task 8 passes, continue with Task 3, **Build the Curriculum Framework and Grade-Band Explorer**, in `docs/superpowers/plans/2026-07-15-the-thoughtful-feed-implementation.md`. Reuse the content types, tokens, header, footer, and curriculum data established here. Do not restore the earlier cream-and-brutalist homepage styling or its original transforming-feed component.
