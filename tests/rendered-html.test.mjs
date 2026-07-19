import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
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
  assert.match(html, /href="\/contact#partner"/);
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
