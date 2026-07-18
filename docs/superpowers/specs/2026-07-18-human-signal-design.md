# Human Signal Website Redesign

## Status

Approved visual direction for implementation on the `codex/civic-grid-redesign` branch.

## Context

The existing Civic Grid redesign establishes a clear, accessible information architecture across eight public routes, uses Instrument Sans and Base UI-backed shadcn components, and keeps program claims and privacy boundaries accurate. Its flat achromatic presentation, repeated ruled sections, and unused hero rail make the experience feel static and emotionally distant.

The approved Human Signal direction keeps the Civic Grid structure but replaces the strictly achromatic treatment with a lively, classroom-oriented visual language. It takes inspiration from Google Antigravity's expressive scale, choreographed whitespace, graphic motion, and immersive product stages without copying its branding, imagery, or page composition.

## Goals

- Apply Human Signal consistently across the homepage and all seven supporting routes.
- Preserve the current route structure, task-oriented content, scientific limitations, status labels, and audience parity.
- Make the experience feel energetic, memorable, and made for young people and educators without becoming childish or editorial.
- Keep the site fast, accessible, server-first, and easy to navigate on desktop and mobile.
- Continue using shadcn components backed exclusively by Base UI for interactive semantics.
- Use lists, tables, bands, description groups, and purpose-built stages instead of generic cards.

## Visual System

### Palette

Human Signal uses a warm paper ground and near-black ink with four assertive signal colors:

- Paper: warm off-white for primary reading surfaces.
- Ink: near-black for text, rules, and primary actions.
- Signal yellow: attention, emphasis, and selected educational moments.
- Signal coral: pressure, urgency, and human/social prompts.
- Signal violet: reflection, digital systems, and immersive dark sections.
- Signal mint: agency, resolution, and constructive next steps.

Colors are semantic and repeat predictably. They do not encode required meaning without text, shape, or labels. Large color fields may be used for major page bands, interaction stages, and typographic emphasis. Gradients are allowed only when they create a purposeful atmospheric or signal effect; they are not default section decoration.

### Typography

- Retain Instrument Sans for all display and body copy.
- Retain system monospace for indices, statuses, lesson metadata, and compact labels.
- Increase display contrast through oversized grotesk headlines, tight tracking, short line lengths, and occasional stamped highlight fields.
- Keep supporting-page introductions more compact than the homepage hero while preserving a strong typographic moment.
- Do not introduce serif or editorial typography.

### Geometry and Surfaces

- Keep the responsive 12/8/4-column layout and the 1440px maximum shell.
- Use full-width colored bands, horizontal rows, split stages, and oversized symbols to vary rhythm.
- Use 1px ink rules for structural separation.
- Use pill geometry for primary actions, compact statuses, and intentional controls.
- Use modest rounding on immersive media and lesson stages where it reinforces a distinct interactive object.
- Do not wrap ordinary content in cards. A bounded surface is reserved for an actual interactive field, media stage, or focused specimen.

### Graphic Motifs

- The pause symbol is the primary mark and may appear oversized, cropped, or animated within a stage.
- Circular signal paths, annotated arrows, stamps, and numbered tokens create recognizable visual continuity.
- Icon processions may connect sections, but every icon is either meaningful or clearly decorative.
- No canvas or heavy WebGL scene is required. CSS and semantic SVG are sufficient.

## Shared Layout Patterns

### Header

- Use a warm paper surface with a clear structural rule.
- Retain the desktop navigation hierarchy and persistent “Start a conversation” action.
- Change the action to a rounded ink pill and add restrained hover movement.
- Keep the Base UI Sheet mobile navigation, using large colored navigation rows and a 44px minimum target.

### Page Introductions

- Pair compact monospaced context with one oversized task-oriented heading.
- Use one page-specific signal field beside or behind the copy: a pause symbol, annotated orbit, target numeral, or pathway marker.
- Do not use the current empty vertical rail.

### Section Headings

- Keep indexed headings, but vary their composition based on content: inline band, offset two-column introduction, or compact label above a full-width headline.
- Avoid applying the same spacing and divider treatment to every section.

### Ruled Rows and Matrices

- Capability, responsibility, support, status, and principle content stays in semantic lists, tables, or description groups.
- Selected rows may receive a signal-color field or directional marker.
- Zebra striping is replaced by purposeful semantic color grouping.

### Status and Evidence

- Preserve typed status kinds: `target`, `in-development`, `forming`, and `coming-soon`.
- Statuses use explicit labels and distinct shapes or border treatments in addition to color.
- “5 pilot schools” and “500 students” remain first-year targets only.
- Evidence, privacy, and incomplete team information remain clearly labeled and visually separated from verified facts.

### Audience Actions

- School and partner pathways retain equal priority.
- Closing pathways use an equal split with different signal-color fields, direct task language, and equivalent visual weight.
- Collaborator contact remains available where currently supported but does not displace school or partner priority.

## Homepage Composition

1. **Hero:** A split composition with “Pause. Notice. Choose.” as the primary display statement, a warm paper copy field, and a coral pause stage containing an oversized animated pause symbol.
2. **Signal procession:** A compact moving or staggered sequence of numbered and labeled capability tokens bridges the hero and program content.
3. **Capabilities:** Four full-width semantic rows with restrained signal-color fields, numbered labels, short descriptions, and directional affordances.
4. **Pause protocol:** Three equal, full-bleed signal bands for Notice, Question, and Choose. The sequence becomes a memorable spatial object instead of three cards.
5. **Lesson moment:** The Base UI RadioGroup remains a focused client island in a split lesson stage, with the choices on one side and a recognizable phone/social-pressure specimen on the other.
6. **Grade bands:** Base UI Tabs remain a client island. Each grade band gets a distinct typographic composition within the same shared capability system, not an unrelated card.
7. **First-year targets:** A violet band uses large numerals with explicit target labels and the existing explanatory copy.
8. **Evidence and privacy:** A calm, high-contrast reading band presents limitations and safeguards without decorative noise.
9. **Audience pathways:** Equal yellow and coral fields close the page with school and partner tasks.

## Supporting Routes

### Curriculum

- Lead with a violet system field and capability notation.
- Present capabilities as colored ruled rows, grade bands through Base UI Tabs, delivery as a stepped sequence, and the sample lesson as a Human Signal interaction stage.
- Keep development status explicit.

### Schools

- Use a yellow-led introduction and an oversized school/pilot marker.
- Organize pilot fit and responsibilities as checkable semantic rows.
- Present delivery as a numbered pathway and inquiry preparation as a practical checklist band.

### Partners

- Use a coral-led introduction with an orbital support motif.
- Present support types in a capability-style matrix, outcomes enabled as a cause-and-effect sequence, and commitments as explicit trust rows.

### Impact

- Use violet and mint to separate targets, intended outcomes, evaluation plans, and future evidence.
- Large numerals always include a textual status label.
- No target is visually presented as a verified result.

### About

- Use an oversized origin statement with a warm, human composition.
- Present operating principles as full-width signal bands or ruled rows.
- Keep team and advisor information explicitly incomplete and avoid fabricated portraits or credentials.

### FAQ

- Keep the Base UI Accordion as the only main interaction.
- Category headers use signal-color markers; accordion rows remain simple, readable, and keyboard accessible.
- Expanded state uses shape, label, and motion in addition to color.

### Contact

- Present the three existing mailto pathways as equal full-width action bands with prefilled subjects.
- Place preparation guidance adjacent to the relevant pathway instead of in generic cards.
- Do not add a form, backend, tracking, or data collection.

## Interaction and Motion

- Use 140–220ms transitions for controls, rows, and navigation.
- Allow one slow 4–8 second ambient motion in a major stage, such as the breathing pause orbit.
- Use small transforms, underline movement, and shape changes for hover and selection.
- Avoid scroll-jacking, character-by-character headline animation, parallax that disrupts reading, continuous marquee text, and page-wide client state.
- Honor `prefers-reduced-motion` by disabling ambient movement and reducing interaction transforms.
- Preserve visible 2px focus rings, keyboard order, Sheet focus trapping and dismissal, Tabs arrow-key behavior, RadioGroup semantics, and Accordion state behavior.

## Component Architecture

- Keep route pages server-rendered.
- Keep Sheet, Tabs, RadioGroup, and Accordion as isolated client components backed by Base UI.
- Retain the existing shadcn `base-nova` setup and current Button.
- Extend shared semantic patterns only where repeated across routes: page signal fields, indexed section headings, color bands, ruled rows, large targets, and equal audience pathways.
- Do not add shadcn Card or Radix dependencies.
- Prefer CSS/SVG motifs over a new animation runtime.

## Content and Data Contracts

- Preserve all public URLs and introduce no backend, database, analytics, or deployment changes.
- Preserve `GradeBand`, `Capability`, audience keys, and typed status kinds.
- Do not invent lesson duration, curriculum claims, partners, evidence, outcomes, team members, or advisors.
- Preserve privacy boundaries and the existing mailto-only contact model.

## Accessibility and Responsive Behavior

- Maintain WCAG 2.2 AA contrast for text, controls, and focus indicators on every signal color.
- Pair color with labels, numerals, icons, or structural placement.
- Preserve semantic landmarks, heading order, skip link, link names, and native table/list semantics.
- Desktop remains compact and graphic; mobile becomes more relaxed, with colored splits stacking into clear sequential bands.
- Maintain 44px mobile touch targets and prevent horizontal overflow at 390px.
- Decorative motifs are hidden from assistive technology; informative graphics receive concise accessible names.

## Testing and Verification

- Update the design guard to permit the approved Human Signal palette and intentional gradients while continuing to reject legacy neural tokens, canvas, Radix imports, and Card composition.
- Cover semantic structure, typed content, route rendering, and shared patterns in unit tests.
- Verify Sheet, Tabs, RadioGroup, Accordion, mailto links, skip-link behavior, and reduced-motion handling.
- Run `npm run test:unit`, `npm run lint`, `npm run build`, and `npm test` with zero warnings.
- Visually inspect all eight routes at 1440×900, 768×1024, and 390×844, including focus states and open interactive overlays.
- Check console errors, layout shifts, overflow, and contrast across every large signal-color field.

## Out of Scope

- Backend inquiry forms, databases, authentication, analytics, or deployment work.
- New curriculum claims, research findings, partner names, or team information.
- WebGL, canvas scenes, scroll-controlled storytelling, or a homepage-wide client boundary.
- Copying Antigravity branding, logo forms, product screenshots, or exact compositions.

## Acceptance Criteria

- All eight routes share the Human Signal palette, typography, geometry, and graphic motifs.
- The homepage preserves its approved information architecture while delivering clear visual variation and memorable interactive stages.
- Supporting pages feel related but are not identical templates.
- School and partner audiences remain equally prominent.
- Every program target and incomplete area remains accurately labeled.
- Base UI is the only primitive backing shadcn interactions.
- The site remains usable by keyboard, honors reduced motion, and passes the full verification suite.
