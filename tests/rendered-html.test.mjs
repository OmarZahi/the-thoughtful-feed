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
