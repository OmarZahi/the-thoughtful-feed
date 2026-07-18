import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");

function source(path: string) {
  return readFileSync(resolve(projectRoot, path), "utf8");
}

function sourceTree(path: string): string {
  return readdirSync(resolve(projectRoot, path), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(?:css|ts|tsx)$/.test(entry.name))
    .map((entry) => readFileSync(resolve(entry.parentPath, entry.name), "utf8"))
    .join("\n");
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
  it("defines the approved Human Signal palette without legacy neural effects", () => {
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

  it("uses one ambient signal motion and disables it for reduced motion", () => {
    const css = source("app/globals.css");

    expect(css).toContain("@keyframes signal-breathe");
    expect(css.match(/animation:\s*signal-breathe/g)).toHaveLength(1);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("animation: none !important");
  });

  it("keeps the implementation server-first and free of banned composition", () => {
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");

    expect(applicationSource).not.toMatch(
      /<canvas|@radix-ui|components\/ui\/card|scrollYProgress|useScroll|useTransform/i,
    );
    expect(source("app/page.tsx")).not.toMatch(/^\s*["']use client["']/m);
  });
});
