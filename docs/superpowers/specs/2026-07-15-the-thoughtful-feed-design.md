# The Thoughtful Feed — Website Design Specification

Date: 2026-07-15  
Status: Approved design direction  
Working name: The Thoughtful Feed  
Tagline: Helping young people live well online.

## 1. Purpose

The Thoughtful Feed is an early-stage U.S. educational initiative that helps students develop a healthier relationship with social media. The program combines classroom lessons with facilitated workshops. The website must establish a credible institutional foundation, attract pilot schools, invite funding and strategic partnerships, and explain the curriculum without implying that it has already been validated.

The first-year public goal is five pilot schools and 500 students. These are targets, not completed impact figures.

## 2. Audiences and Primary Actions

The primary audiences are:

1. School and district leaders evaluating a pilot.
2. Funders and strategic partners considering early support.

Secondary audiences include educators, families, researchers, advisors, and future collaborators.

Every major page must provide a clear route to one of two primary actions:

- Bring the curriculum to a school.
- Fund or partner with the first 500-student cohort.

## 3. Brand and Experience Direction

The site must feel warm, human, dynamic, visually ambitious, and institutionally credible. It must avoid the appearance of a generic nonprofit template, a static brochure, or a youth-oriented design that feels childish.

The visual language uses:

- Deep ink and warm cream as the foundational colors.
- Electric violet as the primary digital accent.
- Coral, sunflower, mint, and sky blue as controlled supporting colors.
- Bold geometric sans-serif typography for clarity and momentum.
- Expressive editorial serif typography for human emphasis.
- Tactile borders, shadows, layered cards, circular paths, and feed-inspired compositions.

Motion is part of the narrative rather than decorative filler. Each page receives one meaningful interactive moment, while reduced-motion visitors receive an equivalent static sequence.

## 4. Information Architecture

The initial public routes are:

### Home (`/`)

- Mission-led hero.
- Scroll-driven transforming-feed story.
- Short interactive lesson scenario.
- Curriculum overview.
- First-year goals: five schools and 500 students.
- School and funder pathways.
- Institutional origin and guiding principles.
- Final dual call to action.

### Curriculum (`/curriculum`)

- Curriculum philosophy.
- Interactive grade-band explorer.
- Four core capabilities.
- Blended learning cycle.
- Illustrative lesson example.
- Future-ready areas for educator materials, family resources, assessment, and standards alignment.
- Curriculum inquiry call to action.

### For Schools (`/schools`)

- Who the pilot is for.
- What schools receive.
- What participating schools contribute.
- Visual pilot timeline.
- Age-band and delivery overview.
- Frequently asked implementation questions.
- School inquiry form.

### For Funders & Partners (`/partners`)

- Why the first cohort matters.
- What early support enables.
- Partnership types: funding, research, implementation, and strategic collaboration.
- Interactive first-500 model without fabricated financial figures.
- Responsible growth principles.
- Funder and partner inquiry form.

### Impact (`/impact`)

- Clear distinction between goals and achieved results.
- Initial targets: five schools and 500 students.
- Intended student outcomes.
- Evaluation philosophy.
- Reusable modules for future statistics, school stories, research findings, and reports.

### About (`/about`)

- Institutional mission and vision.
- Guiding principles.
- The founder's personal motivation in a supporting role: seeing younger siblings and children struggle with unhealthy social-media use.
- Future-ready team, advisor, and partner modules that remain hidden until real content exists.

### FAQ (`/faq`)

- Age appropriateness.
- Curriculum status.
- School implementation.
- Student privacy and safety.
- Workshop delivery.
- Funding and partnership questions.

### Contact (`/contact`)

- School inquiry path.
- Funder and partner inquiry path.
- General collaboration path.

A future Resources route is anticipated but must remain absent from navigation and search indexing until substantive resources exist.

## 5. Curriculum Framework

The initial curriculum serves grades 4–12 through three age-aware tracks:

### Grades 4–5: Foundations

- Emotions and attention.
- Privacy basics.
- Online kindness.
- Healthy routines.
- Recognizing when to involve a trusted adult.

### Grades 6–8: Navigation

- Peer pressure and group chats.
- Identity and belonging.
- Algorithms and influence.
- Misinformation.
- Boundaries and online conflict.

### Grades 9–12: Agency

- Persuasive design.
- Digital reputation.
- Civic media literacy.
- Online relationships.
- Self-regulation.
- Intentional technology use.

All three tracks develop four core capabilities:

1. Healthy digital habits.
2. Digital judgment.
3. Online safety and well-being.
4. Media and algorithmic literacy.

Each unit follows the same blended sequence:

1. Explore a concept in class.
2. Practice it through a facilitated workshop.
3. Reflect personally.
4. Apply it in real life.

The website describes this as an evolving curriculum framework and uses illustrative examples. It must not claim established efficacy, formal standards alignment, school adoption, or completed evaluation.

## 6. Signature Interactions

### Transforming Feed

The home page's signature interaction is a scroll-driven social feed that changes through three stages:

1. Notice: notifications, pressure, urgency, and persuasive design are visually prominent.
2. Pause: the interface slows and introduces reflective questions.
3. Choose: visual noise recedes and intentional choices become central.

The interaction teaches the mission before asking the visitor to support it.

### Try a Lesson

Visitors respond to a realistic social-media scenario. The interface gives immediate, non-punitive guidance and demonstrates the program's teaching method. The example must avoid collecting student data or presenting itself as a validated assessment.

### Page-Specific Interactions

- Curriculum: grade-band explorer that changes topics, examples, and outcomes in place.
- Schools: staged pilot timeline from preparation through feedback.
- Partners: animated first-500 support model using program activities rather than unverified costs.
- Impact: data-ready modules that can change from targets to verified results over time.

## 7. Inquiry System

The site includes two tailored inquiry forms.

### School Inquiry Fields

- Name.
- Role.
- Email.
- School or district.
- Location.
- Relevant grade bands.
- Interest type: pilot, workshop, curriculum partnership, or general conversation.
- Optional message.
- Consent acknowledgment.

### Funder and Partner Inquiry Fields

- Name.
- Role.
- Email.
- Organization.
- Interest type: funding, research, implementation, strategic partnership, or general conversation.
- Optional message.
- Consent acknowledgment.

### Submission Flow

1. Validate fields on the client for immediate feedback and again on the server for safety.
2. Preserve entered values when validation fails.
3. Save every valid submission in durable platform storage before attempting notification delivery.
4. Send a notification email to `zahy@sas.upenn.edu` through a server-side email adapter.
5. Record notification status separately from submission status.
6. Show a success confirmation once the inquiry is safely stored, even if the notification attempt fails.

The initial email adapter will use Resend. Production deployment requires a Resend API key and a verified sender address stored as hosted secrets. The recipient address is configurable without code changes.

Spam controls include a honeypot field, minimum-completion-time check, server-side length limits, and short-window throttling by normalized sender email. The system does not store student data or visitor IP addresses.

## 8. Content and Component Boundaries

The site uses shared, independently understandable modules:

- Global navigation and footer.
- Hero system.
- Motion and scroll-story primitives.
- Curriculum grade-band explorer.
- Interactive lesson scenario.
- Impact and goal modules.
- Pilot timeline.
- Partner pathway modules.
- Inquiry forms and confirmation states.
- FAQ system.
- Calls to action.

Curriculum content, FAQs, impact values, navigation, and partnership copy live in structured content modules rather than being embedded throughout page components. This allows future migration to a content-management system without redesigning the pages.

Inquiry persistence and notification delivery remain behind a small server-side interface. Page components do not access the database or email provider directly.

## 9. State and Data

- Page interactions use local, non-authoritative state.
- Inquiry records use platform-backed structured storage.
- Browser storage is limited to optional presentation preferences and is not a source of truth.
- No accounts, student profiles, progress tracking, uploads, payments, or protected resources are included in the initial version.

The inquiry record contains the submitted form fields, inquiry type, creation time, consent state, and notification status. The system collects only the information required to respond.

## 10. Failure and Recovery Behavior

- Form validation identifies the specific field that needs attention.
- Network or server errors retain the visitor's entered values and provide a retry action.
- A saved inquiry is never reported as lost solely because its email notification failed.
- Missing email-provider configuration prevents a false claim that notification delivery is active.
- Interactive sections remain understandable if JavaScript is delayed or unavailable.
- Broken or unavailable motion falls back to the complete static story.
- Empty future content modules remain hidden rather than showing placeholders.

## 11. Accessibility and Responsive Behavior

- All interactive controls are keyboard accessible and use visible focus states.
- Motion respects `prefers-reduced-motion` and offers equivalent static sequencing.
- Content maintains readable contrast and does not encode meaning through color alone.
- Forms use explicit labels, useful error messages, and clear success announcements.
- Layouts support mobile, tablet, laptop, and wide desktop screens without horizontal overflow.
- Touch targets remain comfortable on mobile.
- Page hierarchy remains clear for screen readers.

## 12. Search, Sharing, and Performance

- Every route receives a unique title and description.
- Structured headings and descriptive link text support search and accessibility.
- A bespoke social-sharing card reflects the final brand and primary message.
- Public pages use semantic content that remains meaningful before animations initialize.
- Motion avoids unnecessary large libraries and long-running effects.
- Images are optimized and lazy-loaded outside the first viewport.

## 13. Validation Plan

Validation must cover:

- Successful production build.
- Every public route and navigation path.
- Both inquiry forms, including success, validation failure, storage failure, and notification failure.
- Desktop, tablet, and mobile layouts.
- Keyboard navigation.
- Reduced-motion behavior.
- Interactive feed stage changes.
- Lesson-scenario responses.
- Grade-band explorer state changes.
- Correct distinction between goals and achieved impact.
- Page titles, descriptions, and social preview metadata.

## 14. Initial Scope Boundaries

The initial version does not include:

- Student accounts or learning progress.
- A school administrator portal.
- Payments or donation processing.
- Downloadable curriculum materials.
- Public research claims or efficacy claims.
- A visible resource library without real resources.
- A content-management system.
- Multilingual content.

These boundaries keep the foundation credible and maintainable while leaving intentional extension points.

## 15. Acceptance Criteria

The design is complete when:

1. All eight public routes are implemented with coherent navigation.
2. The home page delivers the transforming-feed narrative and interactive lesson.
3. The curriculum page presents the grades 4–12 framework accurately.
4. Schools and partners have distinct, working inquiry pathways.
5. Valid inquiries are stored durably and notification attempts are tracked.
6. Public copy describes targets and intended outcomes honestly.
7. The site is responsive, keyboard accessible, and usable with reduced motion.
8. Content modules can be updated without rewriting page layouts.
9. The final build succeeds and the hosted site uses site-specific metadata and social sharing assets.
10. A production inquiry successfully reaches `zahy@sas.upenn.edu` before the forms are presented as email-enabled.
