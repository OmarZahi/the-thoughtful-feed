# The Living Signal — Homepage Redesign Specification

Date: 2026-07-15  
Status: Approved visual direction; awaiting written-spec review  
Applies to: The Thoughtful Feed homepage and shared motion language

## 1. Relationship to the Base Specification

This document revises the visual direction, homepage composition, and signature interactions in `2026-07-15-the-thoughtful-feed-design.md`. The base specification remains authoritative for the mission, audiences, curriculum, public routes, inquiry system, privacy boundaries, and first-year targets.

Where the two documents differ, this revision replaces the base specification's card-heavy editorial styling and its original transforming-feed presentation. The new direction is named **The Living Signal**.

## 2. Design Objective

The homepage must feel cinematic, playful, and futuristic at the same time. Motion drives the story instead of decorating a conventional page. The experience begins inside the pressure and noise of a social feed, gives the visitor control over that environment, and transforms the same visual elements into the curriculum and the program's first-year pathway.

The result must still feel credible to school leaders, funders, and implementation partners. It may be surprising and expressive, but it must not resemble a game, a technology product dashboard, or a youth trend site. The emotional arc is:

1. **Feel the noise.** The visitor encounters a responsive field of digital signals.
2. **Create space.** Scrolling and interaction slow, sort, and clarify those signals.
3. **Practice agency.** A short lesson lets the visitor make a meaningful choice.
4. **See the system.** The signals become the curriculum's four learning capabilities.
5. **Choose a pathway.** The experience resolves into clear school and partner actions.

## 3. Visual System

### Color and Light

The primary environment uses midnight ink, deep indigo, and near-black violet. Electric violet, coral, mint, sunflower, and sky blue appear as luminous signals rather than large flat panels. Warm cream is reserved for human explanation, lesson content, and key moments of calm.

Soft glows, translucent layers, and restrained grain create depth. Borders remain crisp enough to preserve institutional clarity. The site must avoid excessive neon, generic glassmorphism, and low-contrast text.

### Typography

Headlines use oversized geometric sans-serif type with tight spacing and cinematic line breaks. A warm editorial serif appears selectively on human words such as “attention,” “choice,” and “well.” Supporting copy remains calm, direct, and highly legible.

Kinetic type may translate, reveal, or reorganize as a scene changes. It must never rotate continuously, distort to illegibility, or delay access to the complete message.

### Shape Language

The core motif is a **signal**: a small luminous object representing an alert, reaction, post, question, feeling, or intentional choice. Signals may orbit, drift, connect, and cluster. The same objects persist across scenes so the page feels like one transforming world rather than unrelated sections.

Human warmth appears through imperfect circular paths, soft organic masks, conversational copy, and occasional handwritten-style annotations. Decorative stock photography is not required for the initial build.

## 4. Homepage Experience

### Scene 1: The Attention Field

The opening fills the viewport. A dark spatial field contains drifting signals at different depths. Some respond gently to pointer movement. The headline assembles in two beats:

> Your attention  
> is yours.

The supporting line introduces the grades 4–12 blended curriculum. Two actions remain visible: “Explore the curriculum” and “Bring it to your school.” The field reacts when the visitor moves, but content and navigation never move away from the pointer.

The first scroll gesture pulls the visitor into the field rather than revealing a conventional next block.

### Scene 2: Noise Becomes a Pattern

As scrolling continues, the signals accelerate briefly and form recognizable feed pressures: urgency, comparison, endless scroll, group-chat pressure, and persuasive design. Short phrases arrive one at a time around a fixed central question: “What is this asking for from me?”

The visitor can drag or push a few large signals. This interaction is optional and does not gate the narrative. Releasing a signal returns it to a stable orbit so the scene cannot be broken.

### Scene 3: The Pause

Motion decelerates, the color temperature warms, and the noise separates into three clear prompts:

- What am I feeling?
- What is influencing me?
- What do I want to do next?

The visitor can hold a “Pause the feed” control. While held, ambient motion slows and explanatory labels become visible. A keyboard-operable toggle provides the same state. The control demonstrates the program's teaching method without pretending to assess the visitor.

### Scene 4: Try a Lesson

The spatial field opens into a focused cream-colored lesson surface. A realistic group-chat scenario presents two or three possible responses. Choosing a response immediately changes the surrounding signals: pressure can spread outward, while an intentional response can settle the field.

Feedback is supportive, specific, and non-punitive. All options teach something. The interaction stores no response and collects no student data.

### Scene 5: Curriculum Constellation

The lesson's signals reorganize into four connected capability clusters:

1. Healthy digital habits.
2. Digital judgment.
3. Online safety and well-being.
4. Media and algorithmic literacy.

Hover, focus, or tap expands one cluster with a short explanation and age-aware examples. A visible grade-band selector switches among grades 4–5, 6–8, and 9–12 without moving the visitor to another page. The complete curriculum page remains the destination for deeper detail.

### Scene 6: The First 500

The constellation zooms out and resolves into a simple founding-year pathway: five pilot-school nodes connected to a 500-student goal. The numbers are labeled as targets. Motion communicates responsible growth: one cohort, feedback, refinement, then future expansion.

The scene must not imply that schools have already joined or that students have already been reached.

### Scene 7: Choose the Next Signal

The final scene divides the field into two large interactive pathways:

- **For schools:** bring the curriculum into a school.
- **For funders and partners:** help build the first 500-student cohort.

Pointer movement creates subtle magnetic emphasis, but both pathways remain stable links with descriptive copy. The footer then returns to a quiet, high-contrast institutional layout.

## 5. Navigation and Page Rhythm

The navigation begins transparent over the opening scene and gains an opaque midnight background after the first scene. It includes the working name, curriculum, schools, partners, impact, about, and a primary school action. Mobile navigation opens as a simple full-screen panel rather than a complex animated overlay.

The homepage uses continuous scene transitions instead of boxed sections. Inner pages reuse the visual system more quietly: a small signal field in the hero, one meaningful interaction per page, and conventional content flow for readability. The homepage is the immersive front door; every page does not need to reproduce its intensity.

## 6. Interaction Architecture

The experience is divided into focused units:

- **Motion environment:** detects reduced-motion preference and exposes a single presentation mode to all scenes.
- **Signal field:** draws decorative depth and responds to normalized pointer and scroll inputs. It contains no essential text or controls.
- **Scene controller:** maps homepage scroll progress to named scenes and publishes only the active scene and local progress.
- **Kinetic headline:** reveals complete, semantic headline text with visual transforms layered on top.
- **Draggable signals:** provide optional pointer and touch play with bounded movement and predictable return behavior.
- **Pause control:** switches between active and slowed states through pointer, touch, or keyboard input.
- **Lesson scenario:** owns the selected response and feedback state.
- **Curriculum constellation:** owns grade-band and capability selection.
- **First-500 model:** renders the five-school and 500-student targets from structured content.
- **Audience pathways:** provides stable, semantic links to the school and partner routes.

Essential content and controls remain ordinary HTML. Decorative depth may use a lightweight canvas layer, but canvas must not contain readable copy, navigation, or interaction that lacks a DOM equivalent. The design does not require WebGL or a large 3D dependency.

## 7. State and Data Flow

Scroll position is normalized within the homepage story and converted into scene state. Pointer position is normalized to the viewport and passed only to decorative parallax and magnetic emphasis. Drag state is local to each draggable signal. Lesson and curriculum selections are local, temporary interface state.

No homepage interaction is persisted, transmitted, or used for analytics in the initial version. Editorial copy, curriculum examples, audience actions, and target values come from structured content modules so they remain consistent with inner pages.

## 8. Motion Rules

Motion follows four rules:

1. **Transform, do not decorate.** Movement must reveal a relationship, change a state, or guide attention.
2. **One dominant event at a time.** Background activity quiets whenever text or a decision requires focus.
3. **Respect visitor control.** Scrolling is never hijacked, and no animation traps the visitor in a scene.
4. **Remain equivalent without motion.** Reduced-motion mode presents the same story as a clear sequence of static compositions with instant state changes.

Ambient loops must be slow and subtle. Interaction feedback should begin immediately. Scene transitions should feel fluid without making the page sluggish. No autoplay audio, flashing, rapid zooming, or forced horizontal scrolling is allowed.

## 9. Responsive Behavior

Desktop receives the complete depth field, pointer parallax, and optional drag interactions. Touch layouts reduce object count, enlarge controls, and replace hover behavior with tap/focus behavior. Small screens use shorter scene distances and fewer simultaneous layers.

The mobile experience preserves the emotional arc but prioritizes readable copy and clear actions. Performance or viewport constraints may remove decorative particles, never content or primary interactions.

## 10. Failure and Recovery Behavior

- If decorative canvas initialization fails, the page shows a static gradient and CSS signal composition.
- If JavaScript is unavailable, the complete mission, curriculum capabilities, targets, and audience links remain readable in document order.
- If a pointer or drag interaction is unsupported, scroll and keyboard behavior still reveal the full story.
- Resizing or changing orientation recalculates scene bounds without losing lesson or curriculum selection.
- A scene never relies on a network request to become usable.

## 11. Accessibility and Performance

The experience must meet WCAG 2.2 AA color contrast and keyboard requirements. Focus states are visible against both dark and light scenes. Controls use accurate names and states. The page preserves logical reading order even when visuals overlap spatially.

The initial visual payload should avoid heavy video and unnecessary third-party animation libraries. Decorative layers use transforms and opacity where possible. The signal field limits object count based on viewport size and device capability. Fonts and critical styles load before nonessential motion. Cumulative layout shift must remain negligible.

## 12. Verification Criteria

The redesign is successful when:

- A first-time visitor can state that the program teaches healthier, more intentional social-media use.
- School leaders and funders can find their respective actions without completing the animated story.
- The homepage feels like one transforming environment rather than a stack of cards.
- Pointer, touch, keyboard, reduced-motion, and no-JavaScript presentations retain equivalent meaning.
- The lesson and curriculum interactions work independently of the decorative signal field.
- Five schools and 500 students are always described as targets.
- Automated tests cover scene mapping, lesson feedback, grade-band selection, reduced-motion rendering, and stable audience links.
- Manual checks cover motion comfort, keyboard focus through overlapping scenes, common phone sizes, and mid-range device performance.

## 13. Scope Boundaries

This revision changes the visual and interaction language, not the underlying organizational scope. It does not add accounts, personalization, student tracking, audio, a game system, live social content, a CMS, or completed-impact claims. The working name and public information architecture remain unchanged for now.
