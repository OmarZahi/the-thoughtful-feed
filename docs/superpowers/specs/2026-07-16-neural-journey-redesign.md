# Neural Journey Redesign

**Date:** 2026-07-16  
**Status:** Approved design direction  
**Project:** The Thoughtful Feed

## Purpose

Redesign the existing website so the landing page feels like one continuous journey through a living neural network. The experience should connect the program’s mission—helping young people build healthier attention, judgment, safety, and media literacy—to the metaphor of strengthening intentional neural pathways.

The design must feel scientifically inspired and recognizably neural while remaining cinematic, warm, and imaginative. It must not claim that the program clinically repairs, heals, or changes the frontal cortex.

## Experience Narrative

The page follows a single visual progression:

1. **Noise:** The visitor enters a dense, restless neural environment. Signals fire quickly, paths overlap, and peripheral impulses compete for attention.
2. **Pause:** The visitor slows the system. Electrical activity softens and reflection prompts create visual space.
3. **Choice:** A lesson decision redirects the signal. Reactive choices scatter energy; a thoughtful choice strengthens a clear path.
4. **Learning:** Four curriculum capacities become distinct but connected neural pathways.
5. **Coherence:** First-year goals emerge inside a more stable network.
6. **Connection:** School, funder, and collaborator pathways branch from the strengthened signal.

The visitor should feel that clarity was created through participation, not merely revealed by scrolling.

## Visual System

### Environment

- A persistent full-page neural field sits behind the landing-page sections.
- Neurons use organic branching dendrites, softly glowing cell bodies, fine axon lines, and traveling electrical impulses.
- Layered depth, blur, and parallax create the sensation of moving through a network rather than viewing a flat diagram.
- The visual treatment remains abstract enough to avoid looking clinical, microscopic, or gruesome.

### Palette

- Deep navy and near-black form the neural environment.
- Electric cyan and violet represent active signals.
- Coral represents pressure, urgency, and scattered activity.
- Mint represents reflection, strengthened pathways, and intentional choice.
- Warm cream remains available for readable content surfaces and human contrast.

### Typography and Surfaces

- Keep the current expressive serif and modern sans-serif pairing.
- Replace generic rectangular section backgrounds with translucent membrane-like panels, subtle refraction, and soft edge light.
- Maintain strong text contrast and clear content hierarchy even when animation is disabled.

## Interaction Design

### Neural Field

- Pointer movement creates temporary synaptic connections between nearby nodes.
- Traveling pulses respond subtly to pointer position without requiring precise input.
- Scroll progress drives one global `clarity` value from chaotic to coherent.
- Neural density, jitter, pulse speed, path stability, and color balance derive from that shared value.

### Pause Experience

- The existing “Pause the feed” control becomes a neural regulation interaction.
- Activating it slows competing impulses, reduces coral noise, and organizes nearby signals into a mint pathway.
- Reflection prompts appear as three stable nodes along that pathway.
- The control remains a normal accessible button with visible state and keyboard operation.

### Lesson Scenario

- The scenario becomes a synaptic fork.
- Selecting the reactive option sends short-lived pulses into several fading branches.
- Selecting the thoughtful option sends one sustained pulse through a strengthened connection.
- Written feedback remains the primary explanation; motion reinforces rather than replaces meaning.

### Curriculum

- The four curriculum capacities appear as a connected neural constellation.
- Grade-band selection changes the lesson examples attached to each pathway.
- All four capacities remain visible at once to communicate an integrated curriculum.

### Goals and Pathways

- First-year goals appear inside two stable neural hubs.
- School, funder, and collaborator calls to action become three branches extending from the coherent network.
- Future placeholders for trusted schools, partners, curriculum development, team, advisors, and evaluation remain explicitly labeled as future or in development.

## Page Scope

### Landing Page

The full landing page receives the immersive neural journey. Existing content sections remain in their current order:

1. Hero
2. Noise-to-pause interaction
3. Lesson scenario
4. Curriculum explorer
5. First-year goals
6. Audience pathways and future foundation

### Supporting Pages

Curriculum, schools, partners, impact, about, FAQ, and contact pages receive a quieter version of the neural system:

- low-density neural background;
- restrained traveling pulses;
- neural branch accents in page heroes and cards;
- no full-page scroll choreography.

Supporting-page readability and task completion take priority over immersion.

## Technical Architecture

### Neural Model

Create a deterministic neural-network model in `lib/motion/` that generates nodes, branches, signal paths, depth values, and pulse timing from a seed. Keeping generation deterministic makes the visual stable and testable.

### Rendering

Extend the existing 2D canvas system rather than introduce WebGL. One fixed landing-page canvas renders the global neural field. A lower-intensity reusable variant supports inner pages.

The renderer accepts a small state object:

- `clarity`: normalized scroll progression;
- `paused`: whether the regulation interaction is active;
- `choice`: unset, reactive, or thoughtful;
- `pointer`: normalized pointer position;
- `reducedMotion`: accessibility preference.

Canvas remains decorative and `aria-hidden`. Semantic content and controls stay in the DOM.

### Scene Coordination

One homepage controller derives scene progress from section positions and exposes a normalized state to the neural canvas. Individual content sections emit only meaningful interaction state, such as pause state or lesson choice. This avoids coupling the renderer to component internals.

### Component Boundaries

- `NeuralField`: canvas lifecycle, resizing, and rendering.
- `neural-model`: deterministic nodes, branches, and pulse paths.
- `neural-scene-state`: scroll-to-clarity and interaction-state mapping.
- `LivingSignalStory`: pause experience and reflection prompts.
- `LessonScenario`: decision state and accessible feedback.
- `CurriculumConstellation`: grade selection and pathway content.
- `NeuralPageAccent`: quiet supporting-page visual.

Each unit should expose a small typed interface and remain testable without rendering the full page.

## Performance and Resilience

- Cap device pixel ratio and neural-node count.
- Reduce branch count and effects on compact screens.
- Pause or throttle animation when the document is not visible.
- Avoid per-frame React state updates; animation state remains inside the canvas loop.
- If canvas is unavailable, all content and interactions remain fully usable.
- If `ResizeObserver` or pointer input is unavailable, use viewport sizing and centered default input.
- Do not add third-party rendering dependencies.

## Accessibility

- Respect `prefers-reduced-motion` throughout the site.
- Reduced-motion mode renders a calm static network and removes parallax, traveling pulses, and automatic drift.
- Preserve keyboard access, focus states, heading order, link names, and live feedback.
- Do not encode curriculum meaning only through color or animation.
- Keep decorative neural elements hidden from assistive technology.

## Content and Scientific Boundaries

Approved language may discuss strengthening attention, practicing judgment, building habits, and creating healthier pathways as educational or visual metaphors.

The site must not state or imply that the curriculum:

- repairs neurons;
- fixes the frontal cortex;
- treats a neurological or mental-health condition;
- produces a verified biological change;
- has measured outcomes that do not yet exist.

Any future neuroscience or outcomes claims require qualified expert review and evidence before publication.

## Verification

Implementation is complete only when:

- deterministic neural-model tests pass;
- scene-state tests cover noise, pause, choice, learning, and coherence;
- pause and lesson interactions pass DOM tests;
- reduced-motion behavior is covered;
- all public routes server-render successfully;
- lint and the production build pass;
- canvas failure leaves the page readable and usable;
- the local preview shows no runtime errors;
- the private hosted version is updated only after the validated source is committed.

## Success Criteria

- A visitor immediately feels located inside a living neural network.
- The visual progression from chaos to clarity is perceptible without explanation.
- Interaction visibly strengthens the primary pathway.
- The curriculum, goals, and calls to action remain easy to understand.
- The experience feels premium and memorable rather than clinical or gimmicky.
- The site remains honest about its early-stage program and scientific evidence.
