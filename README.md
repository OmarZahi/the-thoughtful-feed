# The Thoughtful Feed

[Try the interactive lesson](https://omarzahi.github.io/the-thoughtful-feed/) · [Lesson source](components/home/lesson-scenario.tsx) · [Standalone demo source](https://github.com/OmarZahi/the-thoughtful-feed/blob/gh-pages/index.html)

A classmate posts an embarrassing photo and asks everyone to share it before it disappears. What would you do first?

The Thoughtful Feed turns situations like this into interactive media literacy lessons for grades 4–12. Students can choose a response and see how urgency, consent, and peer pressure affect that decision. Schools and partners can explore the curriculum and request a workshop.

![The Thoughtful Feed homepage with its Notice, Question, and Choose prompts](docs/images/preview.jpg)

The standalone demo uses the same scenario and feedback as the Next.js app. Choices stay in the browser.

## Inside the application

| Area | Implementation |
| --- | --- |
| [Interactive lesson](components/home/lesson-scenario.tsx) | React renders a scenario, choices, and feedback from [typed content](content/home.ts). |
| [Curriculum](app/curriculum/page.tsx) | Three grade bands cover online habits, group dynamics, privacy, and misinformation. |
| [Inquiry handler](lib/inquiries/handler.ts) | The Next.js route checks origin and payload size, validates the submission, and stores it through Drizzle and Neon PostgreSQL. Email notification has a separate timeout. |
| [Tests](tests) | Vitest covers the lesson and inquiry logic. Additional tests check rendered routes and responsive layouts. |

## Run the site

Use Node.js 22.13 or later and the committed lockfile. The public pages work without database or email credentials.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) and try both responses in the lesson. Run `npm run test:unit` for the unit and component suite or `npm test` to build and check the rendered routes.

## Configure professional inquiries

Keep credentials in an untracked `.env.local` file. Set `DATABASE_URL` for persistence, then run `npm run db:migrate` against a development database. After schema changes, generate migrations with `npm run db:generate` before applying them.

Email delivery requires `RESEND_API_KEY` and a verified `INQUIRY_FROM_EMAIL`. Set `INQUIRY_TO_EMAIL` explicitly to the intended recipient and `SITE_URL` to the production origin. Without a recipient override, the application uses its configured fallback. Use synthetic test messages and keep student information out of the inquiry form.
