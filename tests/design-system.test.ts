import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");

function source(path: string) {
  return readFileSync(resolve(projectRoot, path), "utf8");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cssRuleBlock(css: string, selector: string) {
  const start = css.indexOf(selector);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  const open = css.indexOf("{", start);
  let depth = 0;

  for (let index = open; index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}") depth -= 1;
    if (depth === 0) return css.slice(open + 1, index);
  }

  throw new Error(`Unclosed CSS block: ${selector}`);
}

function sourceTree(path: string): string {
  return readdirSync(resolve(projectRoot, path), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:css|ts|tsx)$/.test(entry.name))
    .map((entry) => readFileSync(resolve(entry.parentPath, entry.name), "utf8"))
    .join("\n");
}

function tsxSourceTree(path: string): string {
  return readdirSync(resolve(projectRoot, path), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx$/.test(entry.name))
    .map((entry) => readFileSync(resolve(entry.parentPath, entry.name), "utf8"))
    .join("\n");
}

function cssSelectorsContaining(css: string, declaration: RegExp) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((match) => declaration.test(match[2]))
    .map((match) => match[1].trim());
}

function hexLuminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)?.map((value) => Number.parseInt(value, 16) / 255) ?? [];
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(hexLuminance(foreground), hexLuminance(background));
  const darker = Math.min(hexLuminance(foreground), hexLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function hexToken(css: string, token: string) {
  const match = new RegExp(`--${token}:\\s*(#[a-f\\d]{6});`, "i").exec(css);

  expect(match, `--${token}`).not.toBeNull();
  return match?.[1] ?? "";
}

describe("civic grid design guard", () => {
  it("defines the approved Spatial Signal palette without legacy neural effects", () => {
    const css = source("app/globals.css");
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");
    const approvedPalette = {
      paper: "#f4f0e6",
      ink: "#171713",
      "signal-yellow": "#ffd84b",
      "signal-coral": "#ff695c",
      "signal-violet": "#5146db",
      "signal-mint": "#68dcb8",
    };

    for (const [token, value] of Object.entries(approvedPalette)) {
      expect(css).toContain(`--${token}: ${value};`);
    }
    expect(css).toContain("--spatial-haze-violet:");
    expect(css).toContain("--spatial-haze-coral:");
    expect(css).toContain("--spatial-haze-yellow:");
    expect(css).toContain("--spatial-haze-mint:");
    expect(applicationSource).not.toMatch(/canvas|neural|@radix-ui|components\/ui\/card/i);
  });

  it("consumes the generated Instrument Sans font token", () => {
    const css = source("app/globals.css");

    expect(css).toContain("--font-sans: var(--font-instrument-sans);");
    expect(css).toContain("--font-heading: var(--font-instrument-sans);");
  });

  it("uses Base UI and does not introduce Radix or Card composition", () => {
    const packageJson = source("package.json");
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");

    expect(packageJson).toContain('"@base-ui/react"');
    expect(`${packageJson}\n${applicationSource}`).not.toMatch(/@radix-ui|from ["']radix-ui["']|components\/ui\/card/i);
  });

  it("excludes Base UI client references from Vite dependency optimization", () => {
    const viteConfig = source("vite.config.ts");

    expect(viteConfig).toMatch(/environments:\s*\{\s*client:\s*\{\s*optimizeDeps:/);
    expect(viteConfig).toContain('"@base-ui/react"');
    expect(viteConfig).toContain('"@base-ui/utils"');
  });

  it("prebundles the CommonJS external-store shims required by Base UI", () => {
    const viteConfig = source("vite.config.ts");

    expect(viteConfig).toMatch(
      /optimizeDeps:\s*\{[\s\S]*?exclude:\s*\["@base-ui\/react", "@base-ui\/utils"\],[\s\S]*?include:\s*\[\s*"use-sync-external-store\/shim",\s*"use-sync-external-store\/shim\/with-selector",\s*\]/,
    );
  });

  it("limits interaction motion and supplies a reduced-motion override", () => {
    const css = source("app/globals.css");
    const componentSource = sourceTree("components");

    expect(`${css}\n${componentSource}`).not.toMatch(/duration-(?:200|300|500|700|1000)|\b[2-9]\d\dms\b/);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("transition-duration: 0.01ms !important");
  });

  it("keeps every signal surface pairing above WCAG AA contrast", () => {
    const css = source("app/globals.css");
    const palette = {
      ink: hexToken(css, "ink"),
      paper: hexToken(css, "paper"),
      yellow: hexToken(css, "signal-yellow"),
      coral: hexToken(css, "signal-coral"),
      mint: hexToken(css, "signal-mint"),
      violet: hexToken(css, "signal-violet"),
      white: hexToken(css, "primary-foreground"),
    };
    const pairs = [
      [palette.ink, palette.paper],
      [palette.ink, palette.yellow],
      [palette.ink, palette.coral],
      [palette.ink, palette.mint],
      [palette.white, palette.violet],
    ] as const;

    for (const [text, surface] of pairs) {
      expect(contrast(text, surface), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("uses contrasting focus rings on light and dark signal surfaces", () => {
    const css = source("app/globals.css");

    expect(css).toContain("--focus-ring-on-light: var(--ink);");
    expect(css).toContain("--focus-ring-on-dark: #ffffff;");
    expect(css).toContain("--ring: var(--focus-ring-on-light);");
    expect(css).toMatch(
      /\[data-tone="ink"\],\s*\[data-tone="violet"\],\s*\.site-footer\s*\{\s*--ring: var\(--focus-ring-on-dark\);/,
    );
    expect(css).toMatch(
      /\[data-tone="paper"\],\s*\[data-tone="yellow"\],\s*\[data-tone="coral"\],\s*\[data-tone="mint"\]\s*\{\s*--ring: var\(--focus-ring-on-light\);/,
    );
  });

  it("resets the lesson option focus ring for its light surface", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /\.lesson-option\s*\{[\s\S]*?--ring: var\(--focus-ring-on-light\);[\s\S]*?background: var\(--background\);/,
    );
  });

  it("uses opaque ink for audience pathway body copy", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(/\.audience-item p\s*\{\s*color: var\(--ink\);/);
  });

  it("uses white for violet section descriptions", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /\.section-block\[data-tone="violet"\] \.section-heading__copy p\s*\{\s*color: #ffffff;/,
    );
    expect(css).toMatch(
      /\.section-block\[data-tone="violet"\] \.rule-list--light (?:p|span)\s*\{\s*color: #ffffff;/,
    );
  });

  it("uses opaque ink for coral rule-list and CTA descriptions", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /\.section-block\[data-tone="coral"\] \.rule-list p\s*\{\s*color: var\(--ink\);/,
    );
    expect(css).toMatch(
      /\.cta-banner\[data-tone="coral"\] \.eyebrow,\s*\.cta-banner\[data-tone="coral"\] \.cta-banner__copy p\s*\{\s*color: var\(--ink\);/,
    );
  });

  it("keeps every audience link as a centered 2.75rem target", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /\.audience-item a\s*\{[\s\S]*?min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
    expect(css).toMatch(
      /\.audience-item--collaborator a\s*\{[\s\S]*?min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
  });

  it("uses an asymmetric eight-column spatial hero at the tablet breakpoint", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /@media \(max-width: 1080px\) \{[\s\S]*?\.spatial-hero__grid \{\s*grid-template-columns: repeat\(8, minmax\(0, 1fr\)\);[\s\S]*?\.spatial-hero__copy \{\s*grid-column: 1 \/ span 5;[\s\S]*?\.spatial-hero__field \{\s*grid-column: 6 \/ -1;/,
    );
  });

  it("linearizes every orbital chapter node across the full tablet grid", () => {
    const tablet = cssRuleBlock(source("app/globals.css"), "@media (max-width: 1080px)");

    expect(tablet).toMatch(
      /\.capability-constellation__nodes li,\s*\.capability-constellation__nodes li:nth-child\(n\)\s*\{[\s\S]*?grid-column: 1 \/ -1;/,
    );
    expect(tablet).toMatch(
      /\.cohort-cluster__fit li,\s*\.cohort-cluster__fit li:nth-child\(n\)(?:,\s*\.cohort-cluster__fit li:last-child)?\s*\{[\s\S]*?grid-column: 1 \/ -1;/,
    );
    expect(tablet).toMatch(
      /\.delivery-orbit__path > \.pause-step,\s*\.school-pathway__route > \.pause-step\s*\{[\s\S]*?grid-column: 1 \/ -1;[\s\S]*?translate: 0;/,
    );
  });

  it("uses vertical orbital chapter connectors at the tablet breakpoint", () => {
    const tablet = cssRuleBlock(source("app/globals.css"), "@media (max-width: 1080px)");

    for (const selector of [
      ".capability-constellation::before",
      ".cohort-cluster__fit::before",
      ".delivery-orbit__path::after",
      ".school-pathway__route::after",
      ".delivery-orbit__path::before",
      ".school-pathway__route::before",
    ]) {
      expect(tablet, selector).toMatch(
        new RegExp(`${escapeRegExp(selector)}[^}]*width: 1px;[^}]*height: auto;`),
      );
    }
  });

  it("keeps footer action links at a 44px target below desktop", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /@media \(max-width: 1080px\) \{[\s\S]*?\.site-footer__actions a \{\s*min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
  });

  it("keeps homepage measurement and curriculum links at 44px below desktop", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /@media \(max-width: 1080px\) \{[\s\S]*?\.grade-explorer__footer a,\s*\.target-band \.text-link \{\s*min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
  });

  it("uses radial ambient fields and an orbit drift animation with reduced-motion support", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(/\.spatial-field::before[^}]*radial-gradient/s);
    expect(css).not.toMatch(/linear-gradient|conic-gradient/i);
    expect(cssSelectorsContaining(css, /radial-gradient/i)).toEqual([
      ".spatial-field::before",
    ]);
    expect(css).toContain("@keyframes orbit-drift");
    expect(css).not.toMatch(/signal-breathe/);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toMatch(/\.orbit-field__ring,\s*\.signal-node\s*\{\s*animation: none;/);
  });

  it("keeps the implementation server-first and free of banned composition", () => {
    const routeSource = [
      "app/page.tsx",
      "app/curriculum/page.tsx",
      "app/schools/page.tsx",
      "app/partners/page.tsx",
      "app/impact/page.tsx",
      "app/about/page.tsx",
      "app/faq/page.tsx",
      "app/contact/page.tsx",
    ].map(source).join("\n");
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");
    const tsxSource = [tsxSourceTree("app"), tsxSourceTree("components")].join("\n");

    expect(applicationSource).not.toMatch(
      /<canvas|\bWebGL\b|@radix-ui|components\/ui\/card|scrollYProgress|useScroll|useTransform/i,
    );
    expect(tsxSource).not.toMatch(/canvas|@radix-ui|\bCard\b|useScroll|useMotionValue|WebGL|(?:from|import)\s*["'][^"']*(?:three|@react-three)[^"']*["']/i);
    expect(routeSource).not.toMatch(/^\s*["']use client["']/m);
  });
});
