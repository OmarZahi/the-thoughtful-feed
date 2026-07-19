import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";

const origin = "http://127.0.0.1:4175";
let server;
let serverOutput = "";

before(async () => {
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4175"],
    { cwd: process.cwd(), env: { ...process.env, NODE_ENV: "production" }, stdio: ["ignore", "pipe", "pipe"] },
  );
  server.stdout.on("data", (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on("data", (chunk) => { serverOutput += chunk.toString(); });

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Next server did not become ready:\n${serverOutput}`);
});

after(() => server?.kill("SIGTERM"));

async function render(pathname = "/") {
  return fetch(new URL(pathname, origin), { headers: { accept: "text/html" } });
}

test("server-renders the complete homepage journey", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  for (const copy of [
    "Your attention has a shape.",
    "Four practical capabilities for life online.",
    "Three questions before the next move.",
    "Practice the pause before it matters.",
    "The focus changes as students grow.",
    "Start focused. Learn carefully.",
    "Schools and partners build the first cohort together.",
    "The public site does not collect student responses",
    "Evidence will be labeled as such when it exists.",
  ]) {
    assert.ok(html.includes(copy), `expected homepage to include: ${copy}`);
  }
  assert.match(html, /data-spatial-scene="attention"/);
  assert.doesNotMatch(
    html,
    /neural-experience|<canvas|repair neurons|fix the frontal cortex|treats? a neurological/i,
  );
  assert.doesNotMatch(
    html,
    /codex-preview|react-loading-skeleton|Your site is taking shape/i,
  );
});

const spatialRouteContracts = [
  ["/", "attention", null],
  ["/curriculum", "curriculum", "capability-constellation"],
  ["/schools", "schools", "cohort-cluster"],
  ["/partners", "partners", "support-network"],
  ["/impact", "impact", "evidence-radar"],
  ["/about", "about", "origin-field"],
  ["/faq", "faq", "signal-layers"],
  ["/contact", "contact", "audience-portals"],
];

test("server-renders every approved scene and chapter contract", async () => {
  for (const [pathname, scene, chapter] of spatialRouteContracts) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    const html = await response.text();
    assert.match(html, new RegExp(`data-spatial-scene="${scene}"`), pathname);
    if (chapter) {
      assert.match(html, new RegExp(`data-spatial-chapter="${chapter}"`), pathname);
    }
  }
});

const publicRoutes = [
  ["/curriculum", "Practical learning for life online."],
  ["/schools", "A pilot built around your school."],
  ["/partners", "Build the first cohort with us."],
  ["/impact", "Targets first. Evidence when it exists."],
  ["/about", "Why this work exists."],
  ["/faq", "Clear answers about an evolving program."],
  ["/contact", "Start a focused conversation."],
];

for (const [pathname, heading] of publicRoutes) {
  test(`server-renders ${pathname}`, async () => {
    const response = await render(pathname);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(heading), `expected ${pathname} to include its heading`);
    assert.doesNotMatch(
      html,
      /neural-experience|<canvas|repair neurons|fix the frontal cortex|treats? a neurological/i,
    );
    assert.doesNotMatch(
      html,
      /codex-preview|react-loading-skeleton|Your site is taking shape/i,
    );
  });
}

test("server-renders the curriculum capability constellation", async () => {
  const response = await render("/curriculum");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="capability-constellation"/);
  assert.match(html, /data-spatial-scene="curriculum"/);
  for (const copy of [
    "Skills students can carry beyond the classroom.",
    "Grades 4–5 · Foundations",
    "Grades 6–8 · Navigation",
    "Grades 9–12 · Agency",
  ]) {
    assert.ok(html.includes(copy), `expected curriculum to include: ${copy}`);
  }
});

test("server-renders the school cohort cluster", async () => {
  const response = await render("/schools");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="cohort-cluster"/);
  assert.match(html, /data-spatial-scene="schools"/);
  for (const copy of [
    "First-year target · 5 pilot schools",
    "Identify the participating grade bands and school point person.",
    "Coordinate educators, delivery conditions, and family communication.",
    "Make room for responsible reflection after lessons and workshops.",
  ]) {
    assert.ok(html.includes(copy), `expected schools to include: ${copy}`);
  }

  const field = /<figure(?=[^>]*data-spatial-scene="schools")[^>]*>([\s\S]*?)<\/figure>/.exec(html);
  assert.ok(field, "expected rendered Schools orbit field");
  assert.equal((field[1].match(/data-status-kind="target"/g) ?? []).length, 5);
  assert.equal((field[1].match(/>First-year target<\/span>/g) ?? []).length, 5);
});

test("server-renders the partner support network", async () => {
  const response = await render("/partners");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="support-network"/);
  assert.match(html, /data-spatial-scene="partners"/);
  for (const copy of [
    "Funding",
    "Research",
    "Implementation",
    "Strategic collaboration",
    "Targets stay targets",
    "Evidence before claims",
    "Student privacy",
    "Build",
    "Deliver",
    "Learn",
    "Improve",
  ]) {
    assert.ok(html.includes(copy), `expected partners to include: ${copy}`);
  }
  assert.match(html, /id="inquiry"/);
  assert.match(html, /<form[^>]+aria-label="Funder and partner inquiry"/);
  assert.ok(
    html.includes(
      "We will keep 5 pilot schools and 500 students labeled as first-year targets, not achieved impact.",
    ),
    "expected partner target figures to be explicitly labelled as first-year targets, not achieved impact",
  );
});

test("server-renders the impact evidence radar with targets confined to their labelled region", async () => {
  const response = await render("/impact");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="evidence-radar"/);
  assert.match(html, /data-spatial-scene="impact"/);
  assert.ok(html.includes("No impact claims yet"));

  for (const label of ["First-year targets", "Intended outcomes", "Evaluation plans", "Future evidence"]) {
    const heading = new RegExp(`<h2 id="([^"]+)">${label}<\\/h2>`).exec(html);
    assert.ok(heading, `expected impact region heading: ${label}`);
    assert.match(html, new RegExp(`<section[^>]+aria-labelledby="${heading[1]}"`));
  }

  const targets = /<section[^>]+aria-labelledby="impact-targets-title"[^>]*>([\s\S]*?)<\/section>/.exec(html);
  assert.ok(targets, "expected a labelled First-year targets region");
  for (const target of ["5 pilot schools", "500 students"]) {
    assert.ok(targets[1].includes(target), `expected target region to include: ${target}`);
    for (const regionId of ["impact-outcomes-title", "impact-evaluation-title", "impact-evidence-title"]) {
      const region = new RegExp(`<section[^>]+aria-labelledby="${regionId}"[^>]*>([\\s\\S]*?)<\\/section>`).exec(html);
      assert.ok(region, `expected labelled impact region: ${regionId}`);
      assert.ok(!region[1].includes(target), `expected ${target} only in the target region`);
    }
  }
});

test("server-renders the About origin field and its incomplete people boundary", async () => {
  const response = await render("/about");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="origin-field"/);
  assert.match(html, /data-spatial-scene="about"/);
  for (const copy of [
    "Early-stage program",
    "Founder’s note",
    "Human before digital",
    "Practice before preaching",
    "Evidence before claims",
    "Grow with schools",
    "No team or advisor profiles are being claimed yet.",
    "Founder profile",
    "Curriculum development team",
    "Advisors",
    "Student and educator voice",
  ]) {
    assert.ok(html.includes(copy), `expected About to include: ${copy}`);
  }
});

test("server-renders every FAQ signal layer in normal document structure", async () => {
  const response = await render("/faq");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="signal-layers"/);
  assert.match(html, /data-spatial-scene="faq"/);
  for (const copy of [
    "Program",
    "Privacy and evidence",
    "Participation",
    "Who is the curriculum for?",
    "Is the curriculum already in schools?",
    "What does blended delivery mean?",
    "Does the website collect student data?",
    "Are the first-year numbers verified impact?",
    "How can a school get involved?",
    "How can funders or partners help?",
    "Will there be educator and family resources?",
    "The initial framework serves grades 4–12 through age-aware tracks",
    "Five schools and 500 students are first-year targets, not achieved results.",
    "Students explore concepts through classroom lessons",
    "The public site does not collect student responses, profiles, progress, or social-media information.",
    "Evidence will be labeled as such when it exists.",
    "School and district leaders can start a conversation",
    "Support may include funding, research, implementation connections",
    "Yes. The site is prepared for future facilitation materials, family conversation guides, standards alignment, and reports as real content becomes available.",
  ]) {
    assert.ok(html.includes(copy), `expected FAQ to include: ${copy}`);
  }
});

test("server-renders every inquiry form at its approved destination", async () => {
  for (const [pathname, accessibleName] of [
    ["/schools", "School inquiry"],
    ["/partners", "Funder and partner inquiry"],
    ["/contact", "Collaborator inquiry"],
  ]) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    const html = await response.text();
    assert.match(html, new RegExp(`<form[^>]+aria-label="${accessibleName}"`), pathname);
  }
});

test("server-renders three Contact audience portals and their preparation guidance", async () => {
  const response = await render("/contact");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /data-spatial-chapter="audience-portals"/);
  assert.match(html, /data-spatial-scene="contact"/);
  assert.equal((html.match(/class="audience-portal"/g) ?? []).length, 3);
  assert.match(html, /href="\/schools#inquiry"/);
  assert.match(html, /href="\/partners#inquiry"/);
  assert.match(html, /href="#collaborate"/);
  assert.doesNotMatch(html, /mailto:/);
  for (const copy of [
    "Your role and organization",
    "The pathway that interests you",
    "What a useful next conversation would cover",
    "Professional inquiries only. Do not submit student names, responses, profiles, account details, or social-media information.",
  ]) {
    assert.ok(html.includes(copy), `expected Contact to include: ${copy}`);
  }
});
