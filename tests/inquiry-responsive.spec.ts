import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const paths = [
  { path: "/schools#inquiry", form: "School inquiry" },
  { path: "/partners#inquiry", form: "Funder and partner inquiry" },
  { path: "/contact#collaborate", form: "Collaborator inquiry" },
] as const;
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const route of paths) {
  for (const viewport of viewports) {
    test(`${route.form} is responsive at ${viewport.name}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.setViewportSize(viewport);
      await page.goto(route.path);
      const fragment = route.path.split("#")[1];
      const destination = page.locator(`#${fragment}`);

      await expect(destination).toHaveCount(1);
      await expect(destination.getByRole("form", { name: route.form })).toHaveCount(1);
      await expect(page.getByRole("form", { name: route.form })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      if (viewport.name === "mobile") {
        const controls = page.getByRole("form", { name: route.form }).locator('input:not([type="checkbox"]):not([tabindex="-1"]), textarea, [data-slot="select-trigger"], button[type="submit"]');
        for (let index = 0; index < await controls.count(); index += 1) {
          const box = await controls.nth(index).boundingBox();
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }
      }
      expect(errors).toEqual([]);
    });
  }
}

async function fillShared(page: Page, formName: string) {
  const form = page.getByRole("form", { name: formName });
  await form.getByLabel("Full name").fill("Deployment Test Adult");
  await form.getByLabel("Professional role").fill("Program Lead");
  await form.getByLabel("Work email").fill("adult@example.org");
  const organization = form.getByLabel(/^(School or district|Organization|Organization, if applicable)$/);
  await organization.fill("Example Organization");
  await form.getByRole("combobox").press("Enter");
  await page.getByRole("option").first().press("Enter");
  if (formName === "School inquiry") await form.getByLabel("Grades 6–8").press("Space");
  await form.getByLabel("You may use these details to respond to this inquiry.").press("Space");
  return form;
}

for (const route of paths) {
  test(`${route.form} submits by keyboard and announces stored success`, async ({ page }) => {
    await page.route("**/api/inquiries", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ reference: "11111111-1111-4111-8111-111111111111", message: "Your inquiry is safely received. We’ll be in touch." }) });
    });
    await page.goto(route.path);
    const form = await fillShared(page, route.form);
    await form.getByRole("button", { name: /send|introduce/i }).press("Enter");
    await expect(form.getByRole("button", { name: "Sending inquiry" })).toBeDisabled();
    await expect(page.getByRole("status")).toContainText("safely received");
  });
}

test("server field errors preserve values and focus email", async ({ page }) => {
  await page.route("**/api/inquiries", (route) => route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ fieldErrors: { email: "Enter a valid work email address." } }) }));
  await page.goto("/partners#inquiry");
  const form = await fillShared(page, "Funder and partner inquiry");
  await form.getByRole("button", { name: "Send partnership inquiry" }).click();
  await expect(form.getByLabel("Work email")).toBeFocused();
  await expect(form.getByLabel("Full name")).toHaveValue("Deployment Test Adult");
});

test("inquiry transitions stop under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/contact#collaborate");
  const milliseconds = await page.getByLabel("Full name").evaluate((element) => {
    const duration = getComputedStyle(element).transitionDuration;
    return duration.endsWith("ms") ? Number.parseFloat(duration) : Number.parseFloat(duration) * 1_000;
  });
  expect(milliseconds).toBeLessThanOrEqual(0.01);
});

test("native consent checkbox remains compact without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/partners#inquiry", { waitUntil: "networkidle" });

  const consent = page.getByRole("checkbox", { name: "You may use these details to respond to this inquiry." });
  await expect(consent).toHaveCSS("width", "20px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("inquiry layout uses the dedicated eight-column tablet grid", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/schools#inquiry");

  const tracks = await page.locator(".inquiry-layout").evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length,
  );
  expect(tracks).toBe(8);
  await expect(page.locator(".inquiry-layout__intro")).toHaveCSS("grid-column-start", "1");
  await expect(page.getByRole("form", { name: "School inquiry" })).toHaveCSS("grid-column-start", "4");
});
