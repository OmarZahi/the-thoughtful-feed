# Spatial Signal Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current Human Signal presentation with the approved Spatial Signal “Orbital Chapters” design across all eight public routes while preserving verified content, Base UI interactions, accessibility, and server-first rendering.

**Architecture:** Keep route content server-rendered and introduce a small semantic spatial layer made from typed scene data, native HTML, and CSS. `SpatialHero` composes route copy with an `OrbitField`; `OrbitField` renders an ordered list of `SignalNode` items whose coordinates are presentation metadata. Existing Base UI-backed Sheet, Tabs, RadioGroup, and Accordion remain the only client islands.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS v4 token layer, shadcn components backed by Base UI, Vitest, Testing Library, Playwright, and CSS animations with reduced-motion fallbacks.

## Global Constraints

- Preserve every public URL, mailto destination, verified fact, privacy boundary, grade-band contract, and capability contract.
- Keep `5 pilot schools` and `500 students` labeled only as first-year targets.
- Do not add a backend, database, analytics, forms, stock imagery, canvas, WebGL, Radix, generic `Card` composition, scroll-jacking, cursor chasing, or a page-wide client boundary.
- Use Instrument Sans and system mono. Keep the 12/8/4-column responsive grid and 32/24/16px gutters.
- Atmospheric radial gradients are allowed only as nonessential light fields, masks, and falloff. Do not use linear or conic gradients, gradient buttons, gradient containers, or gradients behind required text contrast.
- Keep functional interaction transitions within 120–180ms, ambient motion within 8–14 seconds, translation within 8px, and rotation within 3 degrees. Disable nonessential motion under `prefers-reduced-motion`.
- Use native `figure`, `ol`, `dl`, `table`, headings, links, and rules instead of decorative cards. Maintain 44px touch targets on tablet and mobile.

---

## Task 1: Establish Spatial Signal tokens and design guards

**Files:**

- Modify: `tests/design-system.test.ts`
- Modify: `app/globals.css`

- [ ] **Step 1: Write failing guards for the approved visual language**

Replace the Human Signal animation and color-section assertions with Spatial Signal requirements. Keep the existing bans on neural terms, canvas, Radix, and `Card`. Add assertions equivalent to:

```ts
expect(styles).toContain("--spatial-haze-violet:");
expect(styles).toContain("--spatial-haze-coral:");
expect(styles).toContain("--spatial-haze-yellow:");
expect(styles).toContain("--spatial-haze-mint:");
expect(styles).toMatch(/\.spatial-field::before[^}]*radial-gradient/s);
expect(styles).not.toMatch(/linear-gradient|conic-gradient/);
expect(styles).toContain("@keyframes orbit-drift");
expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
```

Also scan `.tsx` source for `canvas`, `@radix-ui`, `Card`, `useScroll`, `useMotionValue`, and WebGL/three imports.

- [ ] **Step 2: Run the design-system test to verify RED**

Run:

```bash
npx vitest run tests/design-system.test.ts
```

Expected: failures report missing spatial haze tokens, `.spatial-field`, and `orbit-drift`.

- [ ] **Step 3: Replace the foundation token block and ambient field rules**

In `app/globals.css`, keep the current warm paper/ink and signal hues, then define translucent presentation-only haze tokens:

```css
:root {
  --spatial-haze-violet: color-mix(in oklab, var(--signal-violet) 22%, transparent);
  --spatial-haze-coral: color-mix(in oklab, var(--signal-coral) 20%, transparent);
  --spatial-haze-yellow: color-mix(in oklab, var(--signal-yellow) 24%, transparent);
  --spatial-haze-mint: color-mix(in oklab, var(--signal-mint) 22%, transparent);
  --spatial-line: color-mix(in oklab, var(--ink) 18%, transparent);
  --spatial-orbit: color-mix(in oklab, var(--ink) 28%, transparent);
}

.spatial-field {
  isolation: isolate;
  position: relative;
}

.spatial-field::before {
  background: radial-gradient(circle at var(--field-x, 68%) var(--field-y, 42%), var(--field-color) 0, transparent 58%);
  content: "";
  inset: -12%;
  pointer-events: none;
  position: absolute;
  z-index: -1;
}

@keyframes orbit-drift {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0); }
  50% { transform: translate3d(0, -6px, 0) rotate(2deg); }
}

@media (prefers-reduced-motion: reduce) {
  .orbit-field__ring,
  .signal-node { animation: none; }
}
```

Remove the old `signal-breathe` animation and any conflicting Human Signal glow declarations. Do not rewrite route layouts yet.

- [ ] **Step 4: Run the focused test to verify GREEN**

Run `npx vitest run tests/design-system.test.ts`.

Expected: the design-system file passes with no warnings.

- [ ] **Step 5: Commit the foundation**

```bash
git add app/globals.css tests/design-system.test.ts
git commit -m "feat: establish Spatial Signal design tokens"
```

---

## Task 2: Add typed spatial scenes and semantic orbit components

**Files:**

- Modify: `content/types.ts`
- Create: `content/spatial-scenes.ts`
- Create: `components/spatial/signal-node.tsx`
- Create: `components/spatial/orbit-field.tsx`
- Create: `components/spatial/spatial-band.tsx`
- Create: `tests/spatial-scenes.test.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Write component and contract tests**

Create tests that require all eight scene keys, stable logical node order, semantic figure markup, hidden decorative rings, and CSS-coordinate variables:

```tsx
const sceneKeys = ["attention", "curriculum", "schools", "partners", "impact", "about", "faq", "contact"];
expect(Object.keys(spatialScenes)).toEqual(sceneKeys);

render(<OrbitField scene={spatialScenes.attention} />);
expect(screen.getByRole("figure", { name: /attention field/i })).toBeInTheDocument();
expect(screen.getAllByRole("listitem").map((node) => node.textContent)).toEqual([
  expect.stringContaining("Notice"),
  expect.stringContaining("Question"),
  expect.stringContaining("Choose"),
]);
expect(container.querySelector("[aria-hidden='true'].orbit-field__rings")).toBeInTheDocument();
expect(container.querySelector("[style*='--node-x']")).toBeInTheDocument();
```

Add a test that rendering `SpatialBand` creates a section with a labelled heading and no `article` or card role.

- [ ] **Step 2: Run the new test to verify RED**

Run `npx vitest run tests/spatial-scenes.test.tsx`.

Expected: module resolution fails for the new scene and component files.

- [ ] **Step 3: Add the typed scene contracts**

Append to `content/types.ts`:

```ts
export type SpatialSceneKey =
  | "attention" | "curriculum" | "schools" | "partners"
  | "impact" | "about" | "faq" | "contact";

export type SpatialNode = {
  id: string;
  index: string;
  label: string;
  tone: SignalTone;
  x: number;
  y: number;
  statusKind?: StatusKind;
};

export type SpatialScene = {
  key: SpatialSceneKey;
  label: string;
  centerMark: string;
  nodes: readonly SpatialNode[];
};
```

Create `content/spatial-scenes.ts` as `satisfies Record<SpatialSceneKey, SpatialScene>`. Use presentation labels grounded in existing page concepts: Notice/Question/Choose, Habits/Judgment/Safety/Literacy, Fit/Prepare/Learn/Reflect, Funding/Research/Implementation/Strategy, Targets/Outcomes/Evaluation/Evidence, Origin/Principles/People, Program/Privacy/Participation, and Schools/Partners/Collaborators. Coordinates must remain within 8–92 percent.

- [ ] **Step 4: Implement semantic server components**

`SignalNode` renders one `<li>` with `--node-x` and `--node-y` custom properties, a mono index, and a text label. `OrbitField` renders a labelled `<figure>`, decorative ring group, center mark, and an ordered list in data order. Neither file includes `"use client"`.

```tsx
export function OrbitField({ scene, className }: { scene: SpatialScene; className?: string }) {
  const captionId = `${scene.key}-field-caption`;
  return (
    <figure className={cn("orbit-field", className)} data-spatial-scene={scene.key} aria-labelledby={captionId}>
      <figcaption className="sr-only" id={captionId}>{scene.label}</figcaption>
      <div className="orbit-field__rings" aria-hidden="true"><i /><i /><i /></div>
      <span className="orbit-field__center" aria-hidden="true">{scene.centerMark}</span>
      <ol className="orbit-field__nodes">
        {scene.nodes.map((node) => <SignalNode key={node.id} node={node} />)}
      </ol>
    </figure>
  );
}
```

`SpatialBand` takes `id`, `index`, `title`, optional `body`, optional `tone`, and children, and composes `SectionHeading` inside a native `<section>`.

- [ ] **Step 5: Add orbit geometry CSS**

Create responsive `.orbit-field`, `.orbit-field__rings`, `.orbit-field__center`, and `.signal-node` rules. Rings use borders and border-radius only. Nodes use flat fills and borders; they may sit within the allowed atmospheric haze but must keep text on an opaque background. Apply 10–14 second `orbit-drift` animations with staggered delays. Below 768px, keep the figure within the viewport and increase node hit areas to 44px.

- [ ] **Step 6: Verify and commit**

Run:

```bash
npx vitest run tests/spatial-scenes.test.tsx tests/design-system.test.ts
npm run lint
```

Expected: both test files pass and lint exits with zero warnings.

```bash
git add content/types.ts content/spatial-scenes.ts components/spatial app/globals.css tests/spatial-scenes.test.tsx
git commit -m "feat: add semantic spatial scene system"
```

---

## Task 3: Build shared Spatial Signal chrome and hero

**Files:**

- Create: `components/spatial/spatial-hero.tsx`
- Modify: `components/site-header.tsx`
- Modify: `components/site-footer.tsx`
- Modify: `components/cta-banner.tsx`
- Modify: `components/page-hero.tsx`
- Modify: `tests/site-header.test.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Write failing shared-component tests**

Require `SpatialHero` to render its eyebrow, title, body, status, actions, and named scene figure without becoming a client component. Update header tests to expect the current navigation and mobile Sheet semantics plus a visible spatial brand mark. Add a source guard:

```ts
expect(read("components/spatial/spatial-hero.tsx")).not.toMatch(/^['"]use client['"]/);
expect(read("components/site-header.tsx")).toContain("<Sheet>");
expect(read("components/cta-banner.tsx")).not.toMatch(/Card/);
```

- [ ] **Step 2: Run focused tests to verify RED**

Run `npx vitest run tests/site-header.test.tsx tests/public-routes.test.tsx`.

Expected: missing `SpatialHero` assertions and new spatial brand/hero hooks fail.

- [ ] **Step 3: Implement `SpatialHero` and the migration adapter**

Use this public interface:

```ts
type SpatialHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  status?: string;
  scene: SpatialScene;
  actions?: readonly { label: string; href: string; variant?: "primary" | "secondary" }[];
};
```

Render a two-column server-side hero with copy first in DOM order and `OrbitField` second. Keep `PageHero` temporarily as a compatibility adapter that maps its current props to the appropriate `spatialScenes` entry; delete the adapter only after all routes migrate in Tasks 4–7.

- [ ] **Step 4: Refine shared chrome**

Keep the header flat and compact, but add a fine orbit/coordinate mark to the brand and active/hover treatments using border weight and a small signal dot. Keep the Base UI Sheet, focus trapping, skip link, and 44px mobile controls. Refactor the footer and `CtaBanner` into spatial bands with rules, offset labels, and paired actions; do not wrap them in cards or gradient containers.

- [ ] **Step 5: Add shared chrome CSS and verify**

Add `.spatial-hero`, `.spatial-hero__copy`, `.spatial-hero__actions`, `.brand-orbit`, and `.spatial-cta` rules. At 768px and below, place copy before the field and keep the hero at normal document flow height.

Run:

```bash
npx vitest run tests/site-header.test.tsx tests/public-routes.test.tsx tests/spatial-scenes.test.tsx
npm run lint
```

Expected: focused tests and lint pass with zero warnings.

- [ ] **Step 6: Commit shared chrome**

```bash
git add components/spatial/spatial-hero.tsx components/site-header.tsx components/site-footer.tsx components/cta-banner.tsx components/page-hero.tsx app/globals.css tests/site-header.test.tsx tests/public-routes.test.tsx
git commit -m "feat: build Spatial Signal shared chrome"
```

---

## Task 4: Build the homepage Attention Field

**Files:**

- Modify: `app/page.tsx`
- Modify: `components/home/home-hero.tsx`
- Modify: `components/home/signal-procession.tsx`
- Modify: `components/home/audience-pathways.tsx`
- Modify: `components/home/capability-table.tsx`
- Modify: `components/home/pause-protocol.tsx`
- Modify: `components/home/lesson-scenario.tsx`
- Modify: `components/home/curriculum-constellation.tsx`
- Modify: `components/home/first-year-goals.tsx`
- Modify: `tests/home-hero.test.tsx`
- Modify: `tests/home-content.test.ts`
- Modify: `tests/home-pathways.test.tsx`
- Modify: `tests/home-learning.test.tsx`
- Modify: `tests/home-client-boundary.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `app/globals.css`

- [ ] **Step 1: Write the Attention Field acceptance tests**

Update the hero expectation to the approved copy `Your attention has a shape.` and require the `attention` scene figure. Require equal School and Partner entry links, all four capability rows, all three pause prompts, both first-year target disclaimers, the privacy guardrail, RadioGroup lesson choice, and grade-band Tabs. Preserve the client-boundary rule:

```ts
expect(read("app/page.tsx")).not.toMatch(/^['"]use client['"]/);
expect(read("components/home/lesson-scenario.tsx")).toMatch(/^['"]use client['"]/);
expect(read("components/home/curriculum-constellation.tsx")).toMatch(/^['"]use client['"]/);
```

- [ ] **Step 2: Run homepage tests to verify RED**

Run:

```bash
npx vitest run tests/home-hero.test.tsx tests/home-content.test.ts tests/home-pathways.test.tsx tests/home-learning.test.tsx tests/home-client-boundary.test.tsx
```

Expected: the new hero, field, and spatial section assertions fail while interaction tests remain informative.

- [ ] **Step 3: Recompose the homepage**

Use `SpatialHero` with `spatialScenes.attention` and two equal actions. Reorder the page to: program definition and equal entry points, capability matrix, three-step pause protocol, lesson choice, grade-band tabs, first-year targets, evidence/privacy guardrails, equal closing actions. Use `SpatialBand` and native tables/lists rather than card grids.

Convert `SignalProcession` into a semantic attention pathway connecting Notice → Question → Choose with a ruled line and indexed labels. Keep `LessonScenario` and `CurriculumConstellation` as the only homepage client islands and preserve their Base UI semantics.

- [ ] **Step 4: Apply homepage spatial styling**

Give the hero an asymmetric attention field. Capability rows become a constellation table with coordinate dots in headers; pause steps sit on one orbital arc; targets use large mono numerals and explicit `First-year target` labels; evidence/privacy content uses a high-contrast ink band with no atmospheric gradient behind copy.

- [ ] **Step 5: Verify homepage behavior and server rendering**

Run:

```bash
npx vitest run tests/home-*.test.ts tests/home-*.test.tsx tests/rendered-html.test.mjs
npm run lint
```

Expected: all homepage and rendered-HTML tests pass; rendered HTML contains `Your attention has a shape.` and no hydration or console warnings.

- [ ] **Step 6: Commit homepage**

```bash
git add app/page.tsx components/home app/globals.css tests/home-*.test.ts tests/home-*.test.tsx tests/rendered-html.test.mjs
git commit -m "feat: build Spatial Signal homepage"
```

---

## Task 5: Add Curriculum Constellation and School Cohort Cluster

**Files:**

- Modify: `app/curriculum/page.tsx`
- Modify: `app/schools/page.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `app/globals.css`

- [ ] **Step 1: Write route-specific chapter tests**

Require `data-spatial-chapter="capability-constellation"` on Curriculum and `data-spatial-chapter="cohort-cluster"` on Schools. Assert the named `curriculum` and `schools` figures, existing route headings, all grade bands, all pilot responsibilities, and the `First-year target · 5 pilot schools` label.

- [ ] **Step 2: Run focused tests to verify RED**

Run `npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs`.

Expected: the new chapter and figure assertions fail.

- [ ] **Step 3: Recompose Curriculum as Capability Constellation**

Replace `PageHero` with `SpatialHero` using `spatialScenes.curriculum`. Arrange capabilities as a semantic ordered constellation around a stable center, keep the three grade-band ruled rows, represent delivery as a connected four-step orbit, retain the sample lesson prompts, and preserve all explicit development-status modules.

- [ ] **Step 4: Recompose Schools as Cohort Cluster**

Replace `PageHero` with `SpatialHero` using `spatialScenes.schools`. Represent pilot fit as the outer cluster, school responsibilities as the inner operating ring, and Fit → Prepare → Learn → Reflect as a connected pathway. Keep future school evidence explicitly incomplete and preserve the school inquiry content and anchor.

- [ ] **Step 5: Add responsive chapter CSS and verify**

At desktop, use asymmetric orbit layouts within the 12-column grid. At tablet/mobile, linearize nodes in their logical list order while retaining connecting rules. Run:

```bash
npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs tests/design-system.test.ts
npm run lint
```

Expected: tests pass, no horizontal overflow styles are introduced, and lint is warning-free.

- [ ] **Step 6: Commit the chapters**

```bash
git add app/curriculum/page.tsx app/schools/page.tsx app/globals.css tests/public-routes.test.tsx tests/rendered-html.test.mjs
git commit -m "feat: add curriculum and schools orbital chapters"
```

---

## Task 6: Add Partner Support Network and Impact Evidence Radar

**Files:**

- Modify: `app/partners/page.tsx`
- Modify: `app/impact/page.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `app/globals.css`

- [ ] **Step 1: Write partner and impact acceptance tests**

Require `data-spatial-chapter="support-network"` and `data-spatial-chapter="evidence-radar"`, named route figures, all support types, and all trust commitments. For Impact, assert separate regions labelled First-year targets, Intended outcomes, Evaluation plans, and Future evidence; assert `5 pilot schools` and `500 students` occur only within target-labelled regions and retain `No impact claims yet`.

- [ ] **Step 2: Run focused tests to verify RED**

Run `npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs`.

Expected: chapter and evidence-radar structure assertions fail.

- [ ] **Step 3: Recompose Partners as Support Network**

Use `SpatialHero` with `spatialScenes.partners`. Place Funding, Research, Implementation, and Strategic collaboration as connected semantic nodes. Preserve the Build → Deliver → Learn → Improve sequence, trust commitments, future recognition statuses, and partner inquiry anchor/mailto pathway.

- [ ] **Step 4: Recompose Impact as Evidence Radar**

Use `SpatialHero` with `spatialScenes.impact`. Render four distinct labelled radar bands: targets closest to the origin, intended outcomes on the next ring, planned evaluation on the next ring, and future evidence at the outer edge. Do not imply progress through position, color, animation, or completion marks. Preserve every disclaimer and future-module limitation.

- [ ] **Step 5: Add chapter CSS, verify, and commit**

Use lines and ring geometry rather than containers. Make every evidence label visible in normal reading flow and linearize in the same order on mobile.

Run:

```bash
npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs tests/design-system.test.ts
npm run lint
```

Expected: all commands pass with zero warnings.

```bash
git add app/partners/page.tsx app/impact/page.tsx app/globals.css tests/public-routes.test.tsx tests/rendered-html.test.mjs
git commit -m "feat: add partner network and evidence radar"
```

---

## Task 7: Complete Origin Field, Signal Layers, and Audience Portals

**Files:**

- Modify: `app/about/page.tsx`
- Modify: `app/faq/page.tsx`
- Modify: `app/contact/page.tsx`
- Delete: `components/page-hero.tsx`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `app/globals.css`

- [ ] **Step 1: Write final route acceptance tests**

Require `data-spatial-chapter="origin-field"`, `data-spatial-chapter="signal-layers"`, and `data-spatial-chapter="audience-portals"`. Assert the About founder note and incomplete people statuses, all FAQ categories and Base UI Accordion state, and all three contact mailto subjects and preparation items. Add a source assertion that no route imports `PageHero`.

- [ ] **Step 2: Run focused tests to verify RED**

Run `npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs`.

Expected: new chapter hooks and removal assertion fail.

- [ ] **Step 3: Recompose About as Origin Field**

Use `SpatialHero` with `spatialScenes.about`. Place the founder note at the visual origin, principles on an expanding ordered field, and team/advisor statuses at the outer boundary. Preserve the exact early-stage and incomplete-status meaning.

- [ ] **Step 4: Recompose FAQ as Signal Layers**

Use `SpatialHero` with `spatialScenes.faq`. Keep the Base UI Accordion and all existing answers, but organize Program, Privacy and evidence, and Participation as three layered ruled regions. Do not hide category labels or make pointer interaction necessary to understand the structure.

- [ ] **Step 5: Recompose Contact as Audience Portals**

Use `SpatialHero` with `spatialScenes.contact`. Render Schools, Funders and partners, and Collaborators as three equal native `<section>` portals with direct mailto links and prefilled subjects. Keep all preparation guidance visible beneath a shared connecting rule.

- [ ] **Step 6: Remove the compatibility hero and verify**

Delete `components/page-hero.tsx` after confirming no imports remain:

```bash
rg 'PageHero|components/page-hero' app components tests
```

Expected: no matches.

Run:

```bash
npx vitest run tests/public-routes.test.tsx tests/rendered-html.test.mjs tests/design-system.test.ts
npm run lint
```

Expected: all commands pass with zero warnings.

- [ ] **Step 7: Commit final routes**

```bash
git add app/about/page.tsx app/faq/page.tsx app/contact/page.tsx app/globals.css tests/public-routes.test.tsx tests/rendered-html.test.mjs
git rm components/page-hero.tsx
git commit -m "feat: complete Spatial Signal public routes"
```

---

## Task 8: Responsive polish, interaction verification, and full quality gate

**Files:**

- Modify: `app/globals.css`
- Modify: `tests/design-system.test.ts`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/rendered-html.test.mjs`
- Create: `tests/spatial-responsive.spec.ts`

- [ ] **Step 1: Add final design and browser guards**

Extend the design guard to require every scene key and chapter hook, forbid `linear-gradient`, `conic-gradient`, canvas/WebGL/Radix/Card imports, and confirm only approved `.spatial-field`/orbit selectors contain `radial-gradient`. Add Playwright coverage that visits all eight routes at 1440×900, 768×1024, and 390×844 and asserts:

```ts
expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
expect(page.locator("main")).toBeVisible();
expect(page.locator("[data-spatial-scene]")).toBeVisible();
```

At mobile width, open and dismiss the Sheet with Escape. On FAQ, keyboard-toggle the first Accordion item. On the homepage, keyboard-select a RadioGroup option and change Tabs. Emulate reduced motion and assert orbit animations compute to `none`.

- [ ] **Step 2: Run new browser coverage to verify RED**

Start the app if needed with `npm run dev`, then run `npx playwright test tests/spatial-responsive.spec.ts`.

Expected: failures identify any remaining overflow, missing spatial hook, or reduced-motion issue.

- [ ] **Step 3: Complete responsive and motion CSS**

Resolve every failure without hiding overflow globally. Ensure:

- desktop spatial compositions remain inside the 1440px shell;
- tablet uses the 8-column grid and 24px gutters;
- mobile uses the 4-column grid, 16px gutters, normal reading order, 44px targets, and no clipped nodes;
- focus rings remain 2px and visible against every surface;
- interaction transitions remain 120–180ms;
- ambient animations remain 8–14 seconds and stop for reduced motion.

- [ ] **Step 4: Run the full automated quality gate**

Run:

```bash
npm run test:unit
npm run lint
npm run build
npm test
```

Expected: every command exits 0 with zero warnings.

- [ ] **Step 5: Visually inspect all routes and interactions**

At 1440×900, 768×1024, and 390×844, inspect `/`, `/curriculum`, `/schools`, `/partners`, `/impact`, `/about`, `/faq`, and `/contact`. Check field alignment, node labels, DOM reading order, overflow, focus states, mobile Sheet, Tabs, RadioGroup, Accordion, mailto links, reduced motion, and browser console. Compare the design language to the approved alternative C mockup without copying Antigravity assets or page structure.

- [ ] **Step 6: Commit final polish**

```bash
git add app/globals.css tests/design-system.test.ts tests/public-routes.test.tsx tests/rendered-html.test.mjs tests/spatial-responsive.spec.ts
git commit -m "feat: complete Spatial Signal website redesign"
```

- [ ] **Step 7: Request final review**

Use `superpowers:requesting-code-review` with the full branch diff from the design-spec commit through HEAD. Address all valid high- and medium-priority findings, rerun the full quality gate, and leave the branch ready for the user’s chosen integration method.
