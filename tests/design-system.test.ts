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

describe("civic grid design guard", () => {
  it("defines the approved Human Signal palette without legacy neural effects", () => {
    const css = source("app/globals.css");
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");

    for (const token of ["paper", "ink", "signal-yellow", "signal-coral", "signal-violet", "signal-mint"]) {
      expect(css).toContain(`--${token}:`);
    }
    expect(applicationSource).not.toMatch(/canvas|neural|@radix-ui|components\/ui\/card/i);
  });

  it("uses Base UI and does not introduce Radix or Card composition", () => {
    const packageJson = source("package.json");
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");

    expect(packageJson).toContain('"@base-ui/react"');
    expect(`${packageJson}\n${applicationSource}`).not.toMatch(/@radix-ui|from ["']radix-ui["']|components\/ui\/card/i);
  });

  it("limits interaction motion and supplies a reduced-motion override", () => {
    const css = source("app/globals.css");
    const componentSource = sourceTree("components");

    expect(`${css}\n${componentSource}`).not.toMatch(/duration-(?:200|300|500|700|1000)|\b[2-9]\d\dms\b/);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("transition-duration: 0.01ms !important");
  });

  it("keeps every signal surface pairing above WCAG AA contrast", () => {
    const pairs = [
      ["#171713", "#f4f0e6"],
      ["#171713", "#ffd84b"],
      ["#171713", "#ff695c"],
      ["#171713", "#68dcb8"],
      ["#ffffff", "#5146db"],
    ] as const;

    for (const [text, surface] of pairs) {
      expect(contrast(text, surface), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
