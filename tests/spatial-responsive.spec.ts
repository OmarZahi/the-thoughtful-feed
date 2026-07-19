import { expect, test, type Page } from "@playwright/test";

const routes = [
  { path: "/", scene: "attention" },
  { path: "/curriculum", scene: "curriculum" },
  { path: "/schools", scene: "schools" },
  { path: "/partners", scene: "partners" },
  { path: "/impact", scene: "impact" },
  { path: "/about", scene: "about" },
  { path: "/faq", scene: "faq" },
  { path: "/contact", scene: "contact" },
] as const;

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const frameworkErrorOverlay = [
  "[data-nextjs-dialog-overlay]",
  "[data-nextjs-error-overlay]",
  "vite-error-overlay",
  "[data-error-overlay]",
].join(", ");

function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

test.describe.configure({ mode: "serial" });

for (const route of routes) {
  for (const viewport of viewports) {
    test(`${route.scene} scene is responsive at ${viewport.name}`, async ({ page }) => {
      const errors = collectPageErrors(page);
      await page.setViewportSize(viewport);
      await page.goto(route.path, { waitUntil: "networkidle" });

      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator(`[data-spatial-scene="${route.scene}"]`)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator(frameworkErrorOverlay)).toHaveCount(0);

      if (viewport.name !== "desktop") {
        const heroGridTracks = await page.locator(".spatial-hero__grid").evaluate((element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").filter(Boolean).length,
        );
        expect(heroGridTracks).toBe(viewport.name === "tablet" ? 8 : 4);

        const footerNavigationHeights = await page.locator(".site-footer__nav a").evaluateAll((links) =>
          links.map((link) => link.getBoundingClientRect().height),
        );
        expect(footerNavigationHeights.length).toBeGreaterThan(0);
        expect(footerNavigationHeights.every((height) => height >= 44)).toBe(true);
      }

      if (viewport.name === "mobile") {
        await page.getByRole("button", { name: "Open navigation" }).click();
        const navigation = page.getByRole("dialog", { name: "Site navigation" });
        await expect(navigation).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(navigation).toBeHidden();
      }

      expect(errors).toEqual([]);
    });
  }
}

test("FAQ Accordion toggles from the keyboard", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/faq", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "Who is the curriculum for?" });

  await expect(trigger).not.toHaveAttribute("data-index", "-1");
  await trigger.focus();
  await page.keyboard.press("Enter");

  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/initial framework serves grades 4–12/i)).toBeVisible();
  expect(errors).toEqual([]);
});

test("homepage RadioGroup and Tabs support arrow-key selection", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/", { waitUntil: "networkidle" });

  const radios = page.getByRole("radio");
  await radios.first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(radios.nth(1)).toBeChecked();

  const tabs = page.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

for (const route of routes) {
  test(`${route.scene} orbit stops with reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route.path, { waitUntil: "domcontentloaded" });

    const animationNames = await page.locator(".orbit-field__ring, .signal-node").evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).animationName),
    );
    expect(animationNames.length).toBeGreaterThan(0);
    expect(animationNames.every((name) => name === "none")).toBe(true);
  });
}
