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
    "Your attention is yours.",
    "The feed moves fast.",
    "Practice the pause before it matters.",
    "Four capacities. One connected life online.",
    "The first signal we want to create.",
    "A healthier online life takes all of us.",
  ]) {
    assert.ok(html.includes(copy), `expected homepage to include: ${copy}`);
  }
  assert.match(html, /neural-experience/);
  assert.doesNotMatch(
    html,
    /repair neurons|fix the frontal cortex|treats? a neurological/i,
  );
  assert.doesNotMatch(
    html,
    /codex-preview|react-loading-skeleton|Your site is taking shape/i,
  );
});

const publicRoutes = [
  ["/curriculum", "A curriculum for life online."],
  ["/schools", "Bring thoughtful digital learning to your school."],
  ["/partners", "Help build the first 500-student cohort."],
  ["/impact", "Goals now. Evidence as we learn."],
  ["/about", "Built from a deeply personal question."],
  ["/faq", "Questions deserve clear answers."],
  ["/contact", "Start the right conversation."],
];

for (const [pathname, heading] of publicRoutes) {
  test(`server-renders ${pathname}`, async () => {
    const response = await render(pathname);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(heading), `expected ${pathname} to include its heading`);
    assert.doesNotMatch(
      html,
      /repair neurons|fix the frontal cortex|treats? a neurological/i,
    );
    assert.doesNotMatch(
      html,
      /codex-preview|react-loading-skeleton|Your site is taking shape/i,
    );
  });
}
