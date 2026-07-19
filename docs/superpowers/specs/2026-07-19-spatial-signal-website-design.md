# The Thoughtful Feed — Spatial Signal Website Design

## Decision

Replace the current Human Signal presentation with the approved alternative C, **Spatial Signal**, across all eight public routes. The redesign uses the **Orbital Chapters** approach: every route has a distinct spatial object system that expresses its actual subject matter, while detailed content remains grounded in readable lists, tables, bands, and description groups.

Motion is intentionally calm. Spatial objects may drift, breathe, or rotate slowly, but the site will not use scroll-jacking, camera transitions, aggressive parallax, canvas, WebGL, or a page-wide client runtime.

## Goals

- Make the program feel original, luminous, and full of possibility without becoming editorial, theatrical, or difficult to navigate.
- Turn invisible digital pressures—attention, influence, consent, evidence, and choice—into visible spatial relationships students and adults can discuss.
- Give each route its own recognizable spatial identity while preserving a coherent site-wide system.
- Preserve every verified fact, route URL, audience pathway, privacy boundary, status limitation, and scientific/content constraint.
- Keep the experience server-first and accessible, with Base UI-backed shadcn interactions limited to the existing semantic client islands.

## Non-goals

- No backend, database, analytics, inquiry form, deployment, or data-collection work.
- No invented curriculum durations, partners, outcomes, evidence, team members, advisors, or lesson claims.
- No stock imagery, decorative cards, draggable toys, scroll choreography, page-transition framework, or 3D engine.
- No recreation of Antigravity's product language, branding, copy, or exact compositions. Its influence is limited to atmosphere, depth, restraint, and a sense of wonder.

## Visual System

### Palette

The base remains warm paper and deep ink. Signal yellow, coral, violet, and mint become luminous spatial fields rather than flat full-page blocks.

- Paper: the primary reading surface.
- Ink: typography, structural rules, and high-contrast controls.
- Violet: attention, algorithms, systems, and evidence.
- Coral: social pressure, urgency, and participation.
- Yellow: agency, choice, and active learning.
- Mint: reflection, care, privacy, and trust.

The selected Spatial Signal direction supersedes the previous flat-surface restriction on gradients. Gradients are allowed only as atmospheric radial fields, soft masks, and restrained light falloff. They must not reduce text contrast, replace semantic labeling, or become button and container decoration.

### Typography

- Instrument Sans remains the display and body family.
- System monospace remains limited to coordinates, indices, statuses, and metadata.
- Headlines use compact grotesk scale, tight tracking, and asymmetric wrapping.
- Body text stays calm, direct, and utilitarian.

### Geometry

- Circular orbits, ellipses, coordinate dots, arcs, and connecting rules represent relationships.
- Spatial objects use one-pixel outlines and selective solid centers.
- Rounded pills remain limited to actions and small controls.
- Detailed information uses ruled rows, tables, ordered lists, and description groups rather than generic cards.

## Page Grammar

Every route follows a shared three-part rhythm:

1. **Spatial stage** — an asymmetric hero that combines the page task with a meaningful orbital object system.
2. **Grounded reading** — structured content bands with clear headings, lists, tables, statuses, and actions.
3. **Spatial interlude** — one route-specific diagram that summarizes or connects the detailed content without replacing it.

The stages are not decorative illustrations. Every node, ring, line, and label maps to a real capability, audience, target, status, step, question, or principle.

## Route Chapters

### Homepage — Attention Field

The hero becomes an airy attention field built around the statement **“Your attention has a shape.”** A central pause mark and small labeled orbit nodes introduce Notice, Question, and Choose. The existing school and partner actions remain equal.

The rest of the page becomes:

- program definition;
- capability constellation;
- three-step pause orbit;
- existing Base UI lesson choice inside a grounded practice field;
- grade-band constellation tabs;
- first-year target radar;
- evidence and privacy boundary;
- school, partner, and collaborator portals.

### Curriculum — Capability Constellation

Four capability nodes form a constellation around the pause protocol. Grade bands act as increasingly distant rings, showing development without implying fixed duration. Delivery steps, sample lesson content, and development status remain grounded below.

### Schools — Cohort Cluster

Five pilot-school nodes form a small cluster around a shared learning center. The cluster represents the first-year target only. Pilot fit, responsibilities, pathway steps, and inquiry preparation remain explicit and readable.

### Partners — Support Network

Funding, research, implementation, and strategy become labeled network nodes connected to the first cohort. Trust commitments form the stable boundary around the network. No organization appears unless verified and approved.

### Impact — Evidence Radar

Concentric radar rings strictly separate first-year targets, intended outcomes, planned evaluation, and future evidence. The layout must make it impossible to read 5 schools or 500 students as achieved impact.

### About — Origin Field

The founder's origin point sits at the center of orbiting operating principles. Team, advisor, and collaborator information remains a separate status layer with explicitly incomplete labels.

### FAQ — Signal Layers

Question categories appear as stacked orbital layers or indexed arcs. The Base UI Accordion remains the interaction mechanism; the spatial layer provides orientation but never hides questions or answers.

### Contact — Audience Portals

School, partner, and collaborator pathways become three spatial portals with equal, clearly labeled destinations. The existing mailto addresses and encoded subjects remain unchanged. Preparation guidance stays visible before the footer.

## Shared Components

### `SpatialHero`

Server-rendered page introduction with eyebrow, title, body, status, actions, and a route-specific spatial scene slot. It replaces the current split hero without making the entire hero a client component.

### `OrbitField`

Server-rendered semantic figure composed of labeled nodes, rings, and connections. It accepts typed node data and a scene variant. CSS controls placement and calm ambient movement.

### `SignalNode`

A small semantic unit with an index, label, tone, optional status, and spatial coordinates. It renders as readable content even when all motion and advanced positioning are disabled.

### `SpatialBand`

A grounded section wrapper that pairs a standard indexed heading with a list, table, description group, or route-specific figure.

### Existing interaction islands

- Site navigation: Base UI Sheet.
- Grade exploration: Base UI Tabs.
- Lesson decision: Base UI RadioGroup.
- FAQ disclosure: Base UI Accordion.

These remain the only client interaction islands. Spatial scenes use CSS and semantic markup, not React state.

## Content and Data Flow

Typed content modules remain the source of truth. Routes pass existing capabilities, grade bands, audience actions, targets, and statuses into server components. Spatial coordinates and scene roles may be added as presentation metadata, but they may not change factual content.

`StatusKind`, `GradeBand`, `Capability`, and audience contracts remain explicit. Spatial objects derive visible labels from those contracts so machine-readable and visible states cannot diverge.

There is no runtime data fetching or error-recovery flow. When information is unverified or incomplete, the page renders the appropriate typed status rather than an empty visual shell.

## Motion and Interaction

- Ambient drift cycles: approximately 8–14 seconds.
- Hover and focus transitions: 120–180 milliseconds.
- Maximum ambient translation: 8px.
- Maximum ambient rotation: 3 degrees.
- No scroll-linked animation, scroll interception, cursor chasing, or required pointer input.
- Interaction feedback must use shape, label, border, and position as well as color.
- `prefers-reduced-motion: reduce` removes ambient animation and nonessential transitions.

## Responsive Behavior

- Desktop: 12-column asymmetric stages with copy occupying roughly 6–7 columns and spatial scenes occupying 5–6.
- Tablet: 8-column stages preserve the side-by-side relationship where legible, otherwise scenes move below the introduction.
- Mobile: 4-column vertical flow; spatial scenes become contained diagrams with no cropped labels or horizontal page overflow.
- Reading surfaces keep 16px mobile, 24px tablet, and 32px desktop gutters.
- All mobile and tablet interactive targets remain at least 44 by 44 pixels.
- Tables may scroll inside labeled containers; the page itself must never scroll horizontally.

## Accessibility

- Maintain semantic landmarks, heading order, explicit figure labels, a working skip link, and focusable main targets.
- Decorative glows and unlabeled orbit strokes remain hidden from assistive technology.
- Meaningful nodes appear in logical DOM order independent of their visual coordinates.
- Text and focus indicators meet WCAG 2.2 AA contrast on every atmospheric field.
- Dark and light nested surfaces use tone-aware focus tokens.
- Spatial diagrams have concise accessible names and nearby text equivalents.
- The design remains fully understandable with CSS animation disabled.

## Testing and Verification

- Preserve all existing content, interaction, rendered-route, and design guards.
- Add component coverage for typed orbit nodes, route scene variants, DOM order, and diagram labels.
- Update design guards to allow only approved atmospheric radial gradients while continuing to reject legacy neural/canvas effects, Radix, Card, WebGL, and homepage-wide client boundaries.
- Verify Sheet dismissal/focus restoration, Tabs keyboard behavior, RadioGroup live feedback, Accordion state, mailto destinations, skip-link focus, and reduced motion.
- Run unit tests, lint, production build, and rendered-route tests with zero warnings.
- Visually verify all eight routes at 1440×900, 768×1024, and 390×844, including open interaction states and browser console output.

## Success Criteria

The completed site should immediately read as the deeper Spatial Signal direction: luminous, airy, spatial, and original. Every route must have a distinct orbital chapter, but users must still find curriculum details, pilot fit, partnership pathways, evidence limits, program background, answers, and contact actions faster than they can admire the atmosphere.
