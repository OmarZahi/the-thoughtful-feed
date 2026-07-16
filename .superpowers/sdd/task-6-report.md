# Task 6 Report: Coherent Goals, Audience Branches, and Supporting Pages

## Status

Complete. Supporting-page heroes now reuse `NeuralField` as a quiet decorative accent, first-year targets are marked as neural hubs, and audience pathway cards are marked and styled as branches. Existing headings, copy, routes, and early-stage labels remain unchanged.

## TDD evidence

### RED

Command:

```bash
npm run test:unit -- tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx
```

Result: exited 1 with 2 expected failures. `canvas.neural-field--accent` was `null`, and `.neural-hub` had length 0 instead of 2. This verified the new tests failed because the requested feature was absent.

### GREEN

Command:

```bash
npm run test:unit -- tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx
```

Result: exited 0; 2 test files passed, 2 tests passed.

### Focused route regression

Command:

```bash
npm run test:unit -- tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx tests/public-routes.test.tsx
```

Result: exited 0; 3 test files passed, 13 tests passed.

## Full verification

- `npm run test:unit` — exited 0; 13 test files passed, 45 tests passed.
- `npx eslint components/neural-page-accent.tsx components/page-hero.tsx components/home/first-year-goals.tsx components/home/audience-pathways.tsx tests/neural-page-accent.test.tsx tests/home-pathways.test.tsx` — exited 0 with no findings.
- `npm run build` — exited 0; all five vinext build stages completed and all eight public routes were emitted.
- `git diff --check` — exited 0 with no whitespace errors.

## Files

- Created `components/neural-page-accent.tsx`.
- Created `tests/neural-page-accent.test.tsx`.
- Modified `components/page-hero.tsx`.
- Modified `components/home/first-year-goals.tsx`.
- Modified `components/home/audience-pathways.tsx`.
- Modified `app/globals.css`.
- Modified `tests/home-pathways.test.tsx`.
- Created `.superpowers/sdd/task-6-report.md`.

## Self-review

- The supporting accent uses the existing deterministic `NeuralField` accent variant and a paused, thoughtful, high-clarity scene.
- The canvas remains `aria-hidden`, inherits `pointer-events: none`, and the page hero copy remains above it at `z-index: 2`.
- Reduced-motion users receive the existing static `NeuralField` rendering path via `useReducedMotion`.
- The old orbit decoration and its dead CSS were replaced; no page heading, copy, route, or accent label was edited.
- Both first-year target articles keep the `First-year target` label and are marked `.neural-hub`.
- All three pathway articles retain their links and copy, gain stable `data-branch` values, and have non-interactive, card-anchored branch connectors. Connectors are hidden on small screens.
- The homepage does not render `PageHero`; its existing `NeuralExperience` remains the only full-page neural canvas, so this work does not add a second homepage canvas.
- Diff review found no unrelated file changes.

## Concerns

None.
