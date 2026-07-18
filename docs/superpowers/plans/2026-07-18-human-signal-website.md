# Human Signal Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat achromatic Civic Grid presentation with the approved Human Signal system across all eight public routes while preserving content accuracy, Base UI interaction semantics, and server-first rendering.

**Architecture:** Keep the existing route and component tree, using one global token and pattern layer in `app/globals.css` plus focused semantic markup changes in shared and route components. Sheet, Tabs, RadioGroup, and Accordion remain the only client islands; color, graphic motifs, and ambient motion use CSS and semantic HTML/SVG rather than canvas or a page-wide runtime.

**Tech Stack:** Next.js 16.2.6, React 19.2.6, TypeScript 5.9.3, Tailwind CSS 4.2.1, shadcn `base-nova`, Base UI 1.6.0, Vitest 4.1.10, Testing Library, vinext.

## Global Constraints

- Preserve every public route URL and introduce no backend, database, analytics, inquiry form, or deployment change.
- Keep Instrument Sans for display/body text and system monospace for indices, statuses, and metadata.
- Use warm paper, ink, signal yellow, signal coral, signal violet, and signal mint consistently; pair color with labels, shape, numerals, or placement.
- Keep school and partner actions at equal visual priority. Collaborator actions remain available without displacing them.
- Keep “5 pilot schools” and “500 students” labeled exclusively as first-year targets.
- Do not invent curriculum duration, partners, evidence, outcomes, team members, advisors, or lesson claims.
- Use Base UI-backed shadcn primitives only for Sheet, Tabs, RadioGroup, Accordion, Badge, Separator, and Button semantics.
- Do not add Radix, shadcn Card, canvas, WebGL, scroll-jacking, parallax, or a homepage-wide client boundary.
- Use full-width bands, ruled rows, lists, tables, and description groups instead of generic cards.
- Keep 44px mobile targets, 2px visible focus rings, WCAG 2.2 AA contrast, semantic landmarks, heading order, skip link behavior, and reduced-motion support.
- Verify every route at 1440×900, 768×1024, and 390×844.

---

### Task 1: Human Signal tokens, contrast guard, and button geometry

**Files:**
- Modify: `tests/design-system.test.ts`
- Modify: `app/globals.css:1-235`
- Modify: `components/ui/button.tsx`

**Interfaces:**
- Consumes: existing shadcn color variable names such as `--background`, `--foreground`, and `--primary`.
- Produces: `--paper`, `--ink`, `--signal-yellow`, `--signal-coral`, `--signal-violet`, and `--signal-mint`; reusable `[data-tone]` surfaces; pill-shaped Button variants.

- [ ] **Step 1: Replace the achromatic-only design guard with Human Signal assertions**

Add a standard sRGB contrast helper and check the exact signal palette:

```ts
function hexLuminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)?.map((value) => Number.parseInt(value, 16) / 255) ?? [];
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(hexLuminance(foreground), hexLuminance(background));
  const darker = Math.min(hexLuminance(foreground), hexLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

it("defines the approved Human Signal palette without legacy neural effects", () => {
  const css = source("app/globals.css");
  const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");

  for (const token of ["paper", "ink", "signal-yellow", "signal-coral", "signal-violet", "signal-mint"]) {
    expect(css).toContain(`--${token}:`);
  }
  expect(applicationSource).not.toMatch(/canvas|neural|@radix-ui|components\/ui\/card/i);
});

it("keeps every signal surface pairing above WCAG AA contrast", () => {
  const pairs = [
    ["#171713", "#f4f0e6"],
    ["#171713", "#ffd84b"],
    ["#171713", "#ff695c"],
    ["#171713", "#68dcb8"],
    ["#ffffff", "#5146db"],
  ] as const;

  for (const [text, surface] of pairs) {
    expect(contrast(text, surface), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
  }
});
```

- [ ] **Step 2: Run the guard and confirm it fails on the current achromatic tokens**

Run: `npm run test:unit -- tests/design-system.test.ts`

Expected: FAIL because the six Human Signal variables do not exist and the old guard still assumes zero chroma.

- [ ] **Step 3: Install the exact palette and semantic tone surfaces**

Replace the current root palette and add tone rules:

```css
:root {
  --paper: #f4f0e6;
  --ink: #171713;
  --signal-yellow: #ffd84b;
  --signal-coral: #ff695c;
  --signal-violet: #5146db;
  --signal-mint: #68dcb8;
  --background: var(--paper);
  --foreground: var(--ink);
  --card: #fffdf7;
  --card-foreground: var(--ink);
  --popover: #fffdf7;
  --popover-foreground: var(--ink);
  --primary: var(--ink);
  --primary-foreground: #ffffff;
  --secondary: var(--signal-yellow);
  --secondary-foreground: var(--ink);
  --muted: #e8e3d8;
  --muted-foreground: #514f49;
  --accent: var(--signal-mint);
  --accent-foreground: var(--ink);
  --destructive: var(--ink);
  --border: #77736b;
  --input: #77736b;
  --ring: var(--ink);
  --radius: 1.25rem;
}

[data-tone="yellow"] { background: var(--signal-yellow); color: var(--ink); }
[data-tone="coral"] { background: var(--signal-coral); color: var(--ink); }
[data-tone="mint"] { background: var(--signal-mint); color: var(--ink); }
[data-tone="violet"] { background: var(--signal-violet); color: #ffffff; }
[data-tone="paper"] { background: var(--paper); color: var(--ink); }
[data-tone="ink"] { background: var(--ink); color: #ffffff; }
```

Map the existing shadcn chart/sidebar variables to the same six colors and keep the Instrument Sans `@theme` font definitions unchanged.

- [ ] **Step 4: Make shadcn buttons match Human Signal**

Change the shared CVA base from `rounded-[2px]` to `rounded-full`, retain Base UI and the existing focus ring, and use signal-aware variants:

```ts
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent text-sm font-semibold whitespace-nowrap uppercase tracking-[0.04em] transition-[transform,background-color,color,border-color] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:transform-none disabled:pointer-events-none disabled:opacity-40 hover:-translate-y-0.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-signal-violet",
        outline: "border-foreground bg-transparent text-foreground hover:bg-secondary aria-expanded:bg-secondary",
        secondary: "border-foreground bg-secondary text-secondary-foreground hover:bg-signal-mint",
        ghost: "text-foreground hover:bg-secondary aria-expanded:bg-secondary",
        destructive: "border-2 border-destructive bg-background text-destructive hover:bg-signal-coral",
        link: "text-primary underline-offset-4 hover:underline",
      },
```

Expose the signal colors in `@theme inline` as `--color-signal-yellow`, `--color-signal-coral`, `--color-signal-violet`, and `--color-signal-mint`.

- [ ] **Step 5: Run the focused guard and lint**

Run: `npm run test:unit -- tests/design-system.test.ts && npm run lint`

Expected: both commands PASS with zero warnings.

- [ ] **Step 6: Commit the foundation**

```bash
git add app/globals.css components/ui/button.tsx tests/design-system.test.ts
git commit -m "feat: establish Human Signal design tokens"
```

---

### Task 2: Shared page signals, header, and footer

**Files:**
- Modify: `content/types.ts`
- Modify: `components/page-hero.tsx`
- Modify: `components/section-heading.tsx`
- Modify: `components/site-header.tsx`
- Modify: `components/site-footer.tsx`
- Modify: `app/curriculum/page.tsx`
- Modify: `app/schools/page.tsx`
- Modify: `app/partners/page.tsx`
- Modify: `app/impact/page.tsx`
- Modify: `app/about/page.tsx`
- Modify: `app/faq/page.tsx`
- Modify: `app/contact/page.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/site-header.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Human Signal `[data-tone]` surfaces from Task 1.
- Produces: `SignalTone`; `PageHero({ eyebrow, title, body, accent, tone, mark })`; `SectionHeading({ index, title, body, tone? })`.

- [ ] **Step 1: Add failing tests for route identity and the Human Signal header**

Extend the route matrix with tone and mark expectations:

```ts
it.each([
  [CurriculumPage, "violet", "04"],
  [SchoolsPage, "yellow", "05"],
  [PartnersPage, "coral", "↗"],
  [ImpactPage, "violet", "500"],
  [AboutPage, "mint", "Ⅱ"],
  [FaqPage, "yellow", "?"],
  [ContactPage, "coral", "↗"],
] as const)("gives %s a Human Signal page field", (Page, tone, mark) => {
  const { container } = render(<Page />);
  expect(container.querySelector(`.page-intro[data-page-tone="${tone}"]`)).toBeInTheDocument();
  expect(container.querySelector(".page-intro__mark")).toHaveTextContent(mark);
});
```

Add this assertion to the header test:

```ts
expect(screen.getByRole("link", { name: "Start a conversation" })).toHaveClass("header-cta");
expect(document.querySelector(".brand-mark")).toHaveTextContent("Ⅱ");
```

- [ ] **Step 2: Run the focused tests and verify the new selectors fail**

Run: `npm run test:unit -- tests/public-routes.test.tsx tests/site-header.test.tsx`

Expected: FAIL because page tones, marks, and the brand mark are absent.

- [ ] **Step 3: Add the shared tone type and signal-aware component APIs**

Add to `content/types.ts`:

```ts
export type SignalTone = "paper" | "ink" | "yellow" | "coral" | "violet" | "mint";
```

Replace `PageHero` with:

```tsx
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
```

Add `tone?: SignalTone` to `SectionHeading`, emit `data-tone={tone}`, and otherwise preserve its heading structure.

- [ ] **Step 4: Assign every route its approved tone and mark**

Pass these exact props to existing `PageHero` calls:

```tsx
// curriculum
tone="violet" mark="04"
// schools
tone="yellow" mark="05"
// partners
tone="coral" mark="↗"
// impact
tone="violet" mark="500"
// about
tone="mint" mark="Ⅱ"
// faq
tone="yellow" mark="?"
// contact
tone="coral" mark="↗"
```

- [ ] **Step 5: Add the brand mark and keep the Base UI Sheet behavior unchanged**

Change the brand content only:

```tsx
<Link className="brand" href="/" aria-label={`${siteMeta.name} home`}>
  <span className="brand-mark" aria-hidden="true">Ⅱ</span>
  <span>{siteMeta.name}</span>
</Link>
```

Do not change Sheet, focus restoration, navigation order, or skip-link markup. Add the same decorative mark before the footer name.

- [ ] **Step 6: Style page signals and shared shell geometry**

Replace the empty metadata rail rules with a two-field composition:

```css
.page-intro { overflow: hidden; border-block-end: 1px solid var(--ink); }
.page-intro__grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); min-height: 34rem; }
.page-intro__copy { grid-column: 1 / span 7; align-self: center; padding-block: 5rem; }
.page-intro__signal { position: relative; grid-column: 9 / -1; display: grid; min-height: 100%; place-items: center; overflow: hidden; border-inline: 1px solid var(--ink); }
.page-intro__mark { position: relative; z-index: 2; font-size: clamp(5rem, 12vw, 11rem); font-weight: 800; line-height: .75; letter-spacing: -.1em; }
.page-intro__orbit { position: absolute; width: 120%; aspect-ratio: 1; border: 1px solid currentColor; border-radius: 50%; }
.page-intro__status { width: fit-content; margin-block-start: 2rem; padding: .5rem .75rem; border: 1px solid currentColor; font-family: var(--font-mono); font-size: .68rem; text-transform: uppercase; }
```

Use the Human Signal palette for the header/footer, make `.header-cta` a pill, and preserve 44px mobile targets and the current responsive breakpoints.

- [ ] **Step 7: Run shared-pattern tests and commit**

Run: `npm run test:unit -- tests/public-routes.test.tsx tests/site-header.test.tsx`

Expected: PASS, including Sheet focus/dismissal tests.

```bash
git add content/types.ts components/page-hero.tsx components/section-heading.tsx components/site-header.tsx components/site-footer.tsx app/curriculum/page.tsx app/schools/page.tsx app/partners/page.tsx app/impact/page.tsx app/about/page.tsx app/faq/page.tsx app/contact/page.tsx app/globals.css tests/public-routes.test.tsx tests/site-header.test.tsx
git commit -m "feat: add Human Signal shared page patterns"
```

---

### Task 3: Homepage hero, signal procession, capabilities, and pause protocol

**Files:**
- Modify: `content/home.ts`
- Modify: `components/home/home-hero.tsx`
- Create: `components/home/signal-procession.tsx`
- Modify: `components/home/capability-table.tsx`
- Modify: `components/home/pause-protocol.tsx`
- Modify: `app/page.tsx`
- Modify: `tests/home-hero.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `homeContent.capabilities` and `homeContent.pausePrompts` without changing their contracts.
- Produces: server-rendered `.home-hero__stage`, `[data-home-signal]`, `.signal-procession`, `.capability-rows`, and tone-tagged `.pause-step` elements.

- [ ] **Step 1: Write failing homepage structure tests**

Change the hero heading expectation and add visual-structure assertions:

```ts
expect(screen.getByRole("heading", { level: 1, name: "Pause. Notice. Choose." })).toBeVisible();
expect(document.querySelector(".home-hero__stage")).toHaveAttribute("data-tone", "coral");
expect(document.querySelector("[data-home-signal]")).toHaveTextContent("Ⅱ");
expect(document.querySelectorAll(".signal-procession__token")).toHaveLength(7);
expect(document.querySelectorAll(".capability-row")).toHaveLength(4);
```

Update the rendered HTML journey to expect `Pause. Notice. Choose.` and remove only the obsolete assertion that rejects the word `gradient`; continue rejecting `neural-experience` and `<canvas`.

- [ ] **Step 2: Run tests and verify they fail on the old hero rail/table**

Run: `npm run test:unit -- tests/home-hero.test.tsx && npm test -- --test-name-pattern="complete homepage journey"`

Expected: FAIL on the new heading and missing signal/stage selectors.

- [ ] **Step 3: Update the hero copy and replace the empty rail with a pause stage**

Set `homeContent.hero.title` to `"Pause. Notice. Choose."` and retain the approved factual body.

Replace `.home-hero__rail` with:

```tsx
<div className="home-hero__stage" data-tone="coral" aria-hidden="true">
  <span className="home-hero__orbit" />
  <span className="home-hero__orbit home-hero__orbit--inner" />
  <span className="home-hero__pause" data-home-signal>Ⅱ</span>
  <span className="home-hero__stage-label">Three questions / one pause</span>
</div>
```

- [ ] **Step 4: Add the server-rendered signal procession**

Create:

```tsx
const tokens = ["01", "?", "NOTICE", "◎", "CHOOSE", "!", "04"] as const;
const tones = ["paper", "yellow", "paper", "mint", "paper", "coral", "paper"] as const;

export function SignalProcession() {
  return (
    <div className="signal-procession" aria-label="Notice, question, and choose">
      <div className="site-shell signal-procession__inner">
        {tokens.map((token, index) => (
          <span className="signal-procession__token" data-tone={tones[index]} key={`${token}-${index}`}>
            {token}
          </span>
        ))}
      </div>
    </div>
  );
}
```

Render it immediately after `<HomeHero />` in `app/page.tsx`.

- [ ] **Step 5: Convert the capability matrix into semantic signal rows**

Replace `CapabilityTable` with an ordered list while preserving all four capability titles and summaries:

```tsx
const tones = ["yellow", "paper", "mint", "paper"] as const;

export function CapabilityTable() {
  return (
    <ol className="capability-rows" aria-label="Curriculum capabilities">
      {homeContent.capabilities.map((capability, index) => (
        <li className="capability-row" data-tone={tones[index]} key={capability.id}>
          <span className="rule-index">{String(index + 1).padStart(2, "0")}</span>
          <h3>{capability.title}</h3>
          <p>{capability.summary}</p>
          <span className="capability-row__arrow" aria-hidden="true">↗</span>
        </li>
      ))}
    </ol>
  );
}
```

Keep the grade-band matrix inside `CurriculumConstellation`, where the table semantics remain useful.

- [ ] **Step 6: Give each pause step an explicit signal tone**

Add `const tones = ["coral", "violet", "yellow"] as const`, apply `data-tone={tones[index]}`, and render the question as `<strong>` with a compact `Notice`, `Question`, or `Choose` label.

- [ ] **Step 7: Style the approved hero and full-width rows**

Replace `.home-hero__rail` rules with a 7/5 split stage, add two circular orbit borders, the oversized pause mark, a 4–8 second `signal-breathe` keyframe, and reduced-motion override. Style `.signal-procession__inner` as seven evenly distributed circular tokens, `.capability-row` as a 12-column ruled row, and `.pause-grid` as three full-width color fields.

- [ ] **Step 8: Run homepage tests and commit**

Run: `npm run test:unit -- tests/home-hero.test.tsx tests/home-client-boundary.test.tsx && npm test -- --test-name-pattern="complete homepage journey"`

Expected: PASS; `app/page.tsx` remains a server component and no canvas exists.

```bash
git add content/home.ts components/home/home-hero.tsx components/home/signal-procession.tsx components/home/capability-table.tsx components/home/pause-protocol.tsx app/page.tsx app/globals.css tests/home-hero.test.tsx tests/rendered-html.test.mjs
git commit -m "feat: build the Human Signal homepage sequence"
```

---

### Task 4: Homepage lesson, grade bands, targets, and audience pathways

**Files:**
- Modify: `components/home/lesson-scenario.tsx`
- Modify: `components/home/curriculum-constellation.tsx`
- Modify: `components/home/first-year-goals.tsx`
- Modify: `components/home/audience-pathways.tsx`
- Modify: `app/page.tsx`
- Modify: `tests/home-learning.test.tsx`
- Modify: `tests/home-pathways.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: existing Base UI RadioGroup and Tabs APIs unchanged.
- Produces: `.lesson-stage`, `.target-band`, two equal `[data-audience-primary]` pathways, and a secondary collaborator/foundation band.

- [ ] **Step 1: Add failing tests for Human Signal interaction stages**

Add:

```ts
expect(document.querySelector(".lesson-stage")).toHaveAttribute("data-tone", "mint");
expect(document.querySelector(".lesson-feedback")).toHaveAttribute("aria-live", "polite");
```

And in pathway tests:

```ts
expect(document.querySelector(".target-band")).toHaveAttribute("data-tone", "violet");
expect(document.querySelectorAll("[data-audience-primary]")).toHaveLength(2);
expect(document.querySelector("[data-audience='collaborator']")).not.toHaveAttribute("data-audience-primary");
```

- [ ] **Step 2: Run tests and verify stage/priority assertions fail**

Run: `npm run test:unit -- tests/home-learning.test.tsx tests/home-pathways.test.tsx`

Expected: FAIL because the current components have no tone stage or audience-priority markers.

- [ ] **Step 3: Turn the lesson scenario into a recognizable social-pressure stage**

Keep RadioGroup state and labels unchanged. Wrap the prompt side as:

```tsx
<article className="lesson-stage" data-tone="mint">
  <span className="lesson-stage__scribble" aria-hidden="true">?</span>
  <div className="lesson-phone">
    <div className="lesson-phone__top" aria-hidden="true" />
    <p className="scenario-panel__prompt">{homeContent.lesson.scenario}</p>
  </div>
  <span className="lesson-stage__arrow" aria-hidden="true">↗</span>
</article>
```

Preserve `aria-live="polite"` on feedback and the Base UI RadioGroup behavior.

- [ ] **Step 4: Restyle grade bands without changing the Tabs contract**

Keep the existing table inside each `TabsContent`. Style `TabsList` as a connected signal bar, selected `TabsTrigger` as an ink or yellow pill, and `TabsContent` as a single bounded specimen with no generic Card component.

- [ ] **Step 5: Merge first-year targets into one violet band**

Wrap the metric grid with:

```tsx
<div className="target-band" data-tone="violet">
  <div className="metric-grid">...</div>
  <Link className="text-link" href="/impact">...</Link>
</div>
```

Continue rendering the exact `First-year target` label once per metric and preserve `data-metric`.

- [ ] **Step 6: Keep schools and partners equal while demoting collaborator chrome**

Split `pathways` into `const primaryPathways = pathways.slice(0, 2)` and the collaborator item. Render the first two as equal yellow/coral fields with `data-audience-primary`; render the collaborator as one full-width mint ruled row above the foundation statuses.

- [ ] **Step 7: Apply varied tone bands in `app/page.tsx`**

Use `data-tone="paper"`, `data-tone="yellow"`, `data-tone="ink"`, `data-tone="mint"`, and `data-tone="violet"` on major homepage sections according to the approved sequence. Do not add client state to the route.

- [ ] **Step 8: Run interaction/pathway tests and commit**

Run: `npm run test:unit -- tests/home-learning.test.tsx tests/home-pathways.test.tsx tests/home-client-boundary.test.tsx`

Expected: PASS, including RadioGroup and Tabs keyboard tests.

```bash
git add components/home/lesson-scenario.tsx components/home/curriculum-constellation.tsx components/home/first-year-goals.tsx components/home/audience-pathways.tsx app/page.tsx app/globals.css tests/home-learning.test.tsx tests/home-pathways.test.tsx
git commit -m "feat: finish Human Signal homepage interactions"
```

---

### Task 5: Curriculum, Schools, and Partners route treatments

**Files:**
- Modify: `app/curriculum/page.tsx`
- Modify: `app/schools/page.tsx`
- Modify: `app/partners/page.tsx`
- Modify: `components/cta-banner.tsx`
- Modify: `components/future-module.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `PageHero` tone/mark API, `.rule-list`, `.pause-grid`, `.status-grid`, and `CtaBanner`.
- Produces: route-level `data-route` markers, semantic `data-tone` bands, and signal-aware CTA/status rows.

- [ ] **Step 1: Add failing route treatment assertions**

```ts
it.each([
  [CurriculumPage, "curriculum", ["violet", "yellow", "ink"]],
  [SchoolsPage, "schools", ["yellow", "mint", "coral"]],
  [PartnersPage, "partners", ["coral", "violet", "ink"]],
] as const)("applies Human Signal bands to %s", (Page, route, tones) => {
  const { container } = render(<Page />);
  const main = container.querySelector(`main[data-route="${route}"]`);
  expect(main).toBeInTheDocument();
  for (const tone of tones) expect(main?.querySelector(`[data-tone="${tone}"]`)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the route test and confirm the markers fail**

Run: `npm run test:unit -- tests/public-routes.test.tsx`

Expected: FAIL because route and tone markers are absent.

- [ ] **Step 3: Apply route and tone markers without changing factual copy**

Set `data-route="curriculum"`, `data-route="schools"`, or `data-route="partners"` on each `<main>`. Add the exact tone sequences from the test to existing `section-block` elements. Retain all current arrays, statuses, targets, responsibilities, trust commitments, and mailto destinations.

- [ ] **Step 4: Compose curriculum as capabilities, bands, delivery, lesson, and status**

Keep capabilities and grade bands as ruled lists, style delivery with numbered signal rows, and use the existing pause prompts inside an ink sample-lesson band. Do not invent duration or standards claims.

- [ ] **Step 5: Compose schools as fit, responsibilities, delivery pathway, and inquiry preparation**

Use yellow for pilot fit, mint for responsibilities, coral/yellow/mint for pathway steps, and a clear ink privacy/evaluation boundary. Preserve `5 pilot schools` as a target.

- [ ] **Step 6: Compose partners as support matrix, enablement sequence, and trust rows**

Use coral for support, violet for the build/deliver/learn/improve sequence, and ink for trust commitments. Keep unconfirmed partner recognition in explicit status rows.

- [ ] **Step 7: Make CTA and status modules signal-aware without cards**

Add an optional `tone?: SignalTone` prop to `CtaBanner` and `FutureModule`, emit `data-tone`, and style them as full-width/action rows. Default `CtaBanner` to `yellow` and `FutureModule` to `paper`; do not create bounded Card wrappers.

- [ ] **Step 8: Run route tests and commit**

Run: `npm run test:unit -- tests/public-routes.test.tsx && npm run lint`

Expected: PASS with all facts and headings unchanged.

```bash
git add app/curriculum/page.tsx app/schools/page.tsx app/partners/page.tsx components/cta-banner.tsx components/future-module.tsx app/globals.css tests/public-routes.test.tsx
git commit -m "feat: apply Human Signal to program routes"
```

---

### Task 6: Impact, About, FAQ, and Contact route treatments

**Files:**
- Modify: `app/impact/page.tsx`
- Modify: `app/about/page.tsx`
- Modify: `app/faq/page.tsx`
- Modify: `app/contact/page.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Human Signal shared tones, Base UI Accordion, mailto links, typed statuses.
- Produces: route-level `data-route` markers and explicit signal sections for evidence, origin, questions, and inquiry pathways.

- [ ] **Step 1: Add failing assertions for the remaining route identities**

```ts
it.each([
  [ImpactPage, "impact"],
  [AboutPage, "about"],
  [FaqPage, "faq"],
  [ContactPage, "contact"],
] as const)("identifies the Human Signal %s route", (Page, route) => {
  const { container } = render(<Page />);
  expect(container.querySelector(`main[data-route="${route}"]`)).toBeInTheDocument();
});
```

Keep the existing Accordion and mailto assertions intact.

- [ ] **Step 2: Run the route tests and confirm the new identities fail**

Run: `npm run test:unit -- tests/public-routes.test.tsx`

Expected: FAIL only on missing `data-route` attributes.

- [ ] **Step 3: Separate impact targets, intended outcomes, plans, and evidence with signal bands**

Set `data-route="impact"`. Use violet only for the target band, mint for intended outcomes, paper for evaluation plans, and ink for future evidence. Keep `Target, not verified impact.` visible for both numerals.

- [ ] **Step 4: Give About a warm origin and explicit incomplete people rows**

Set `data-route="about"`. Use mint for the origin quotation, alternating yellow/coral/mint/paper rows for operating principles, and paper status rows for team/advisor information. Preserve the founder note verbatim and all incomplete labels.

- [ ] **Step 5: Give FAQ category markers without changing Accordion semantics**

Set `data-route="faq"`, assign `data-tone="yellow"`, `data-tone="mint"`, and `data-tone="coral"` to the three `.faq-category` elements, and style only their category header marker. Keep `AccordionItem`, `AccordionTrigger`, and `AccordionContent` unchanged.

- [ ] **Step 6: Turn contact pathways into three full-width action bands**

Set `data-route="contact"` and apply yellow, coral, and mint by index:

```tsx
const tones = ["yellow", "coral", "mint"] as const;
// ...
<article className="contact-item" data-tone={tones[index]} id={pathway.id} key={pathway.id}>
```

Preserve the exact `mailto:` addresses and encoded subjects. Keep preparation guidance as a ruled list rather than a card.

- [ ] **Step 7: Run accessibility/content tests and commit**

Run: `npm run test:unit -- tests/public-routes.test.tsx`

Expected: PASS, including Accordion state, heading order, explicit future evidence, and mailto destinations.

```bash
git add app/impact/page.tsx app/about/page.tsx app/faq/page.tsx app/contact/page.tsx app/globals.css tests/public-routes.test.tsx
git commit -m "feat: apply Human Signal to trust and contact routes"
```

---

### Task 7: Motion, responsive behavior, and design guard completion

**Files:**
- Modify: `tests/design-system.test.ts`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: all Human Signal selectors created in Tasks 1–6.
- Produces: one ambient `signal-breathe` animation, 140–220ms interaction transitions, stacked mobile layouts, and a final static source guard.

- [ ] **Step 1: Add failing motion and source guard expectations**

```ts
it("uses one ambient signal motion and disables it for reduced motion", () => {
  const css = source("app/globals.css");
  expect(css).toContain("@keyframes signal-breathe");
  expect(css.match(/animation:\s*signal-breathe/g)).toHaveLength(1);
  expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  expect(css).toContain("animation: none !important");
});

it("keeps the implementation server-first and free of banned composition", () => {
  const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");
  expect(applicationSource).not.toMatch(/<canvas|@radix-ui|components\/ui\/card|scrollYProgress|useScroll|useTransform/i);
  expect(source("app/page.tsx")).not.toMatch(/^\s*["']use client["']/m);
});
```

- [ ] **Step 2: Run the guard and verify the reduced-motion assertion fails until finalized**

Run: `npm run test:unit -- tests/design-system.test.ts`

Expected: FAIL if the final override or single-animation count is incomplete.

- [ ] **Step 3: Finalize responsive layouts**

At `max-width: 1080px`, reduce display sizes and convert 12-column hero/intro fields to balanced 7/5 layouts. At `max-width: 720px`, stack hero, page signals, lesson stages, targets, audience pathways, contact bands, and route split layouts into one column; keep 16px gutters and 44px targets. Ensure tables alone use horizontal overflow.

- [ ] **Step 4: Finalize reduced-motion behavior**

Use one ambient animation declaration:

```css
.home-hero__orbit--inner { animation: signal-breathe 6s ease-in-out infinite; }

@keyframes signal-breathe {
  50% { transform: scale(.92) rotate(4deg); border-radius: 44% 56% 52% 48%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation: none !important;
    transition-duration: .01ms !important;
    transition-delay: 0ms !important;
  }
}
```

- [ ] **Step 5: Run all unit tests and lint**

Run: `npm run test:unit && npm run lint`

Expected: 0 failed tests and zero lint warnings.

- [ ] **Step 6: Commit responsive and guard work**

```bash
git add app/globals.css tests/design-system.test.ts
git commit -m "test: guard Human Signal responsive behavior"
```

---

### Task 8: Production build, rendered routes, and visual verification

**Files:**
- Modify: `tests/rendered-html.test.mjs`
- Modify only if verification finds a defect: files from Tasks 1–7

**Interfaces:**
- Consumes: complete Human Signal implementation.
- Produces: passing production build, server-rendered route coverage, and visual evidence for all required viewports.

- [ ] **Step 1: Finalize rendered HTML guards**

Keep the complete homepage copy journey, update the hero string to `Pause. Notice. Choose.`, and use this negative assertion for every route:

```js
assert.doesNotMatch(html, /neural-experience|<canvas|repair neurons|fix the frontal cortex|treats? a neurological/i);
```

Do not reject intentional Human Signal gradients.

- [ ] **Step 2: Run the production build**

Run: `npm run build`

Expected: exit 0 with all eight routes compiled and zero warnings.

- [ ] **Step 3: Run rendered route tests**

Run: `npm test`

Expected: eight route tests PASS, including the complete server-rendered homepage journey.

- [ ] **Step 4: Start or reuse the local production-equivalent preview**

Run: `npm run dev`

Expected: the site is available locally with no console errors. Keep the process in an interactive session for browser verification.

- [ ] **Step 5: Verify every route at three viewports**

Visit `/`, `/curriculum`, `/schools`, `/partners`, `/impact`, `/about`, `/faq`, and `/contact` at 1440×900, 768×1024, and 390×844. For each route verify:

```text
- No horizontal overflow or clipped display text.
- Header action and mobile Sheet remain reachable.
- Signal color fields maintain readable contrast.
- Headings and rules align to the responsive grid.
- Tabs, RadioGroup, and Accordion work by keyboard.
- Targets and incomplete statuses remain explicit.
- No console errors or hydration warnings.
```

- [ ] **Step 6: Verify open interaction states and reduced motion**

Open the mobile Sheet, switch grade Tabs with arrow keys, select both lesson RadioGroup choices, open one FAQ Accordion item, and emulate `prefers-reduced-motion: reduce`. Confirm focus restoration, visible focus rings, live feedback, and no ambient pause animation.

- [ ] **Step 7: Run the complete verification suite after any visual fixes**

Run: `npm run test:unit && npm run lint && npm run build && npm test`

Expected: all commands PASS with zero warnings.

- [ ] **Step 8: Commit the verified result**

```bash
git add tests/rendered-html.test.mjs
git commit -m "feat: complete Human Signal website redesign"
```
