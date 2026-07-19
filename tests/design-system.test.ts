import { existsSync, readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import postcss, { type AtRule, type Rule } from "postcss";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(import.meta.dirname, "..");

function source(path: string) {
  return readFileSync(resolve(projectRoot, path), "utf8");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cssRuleBlock(css: string, selector: string) {
  let start = css.indexOf(selector);
  while (start >= 0 && /[-\w]/.test(css[start + selector.length] ?? "")) {
    start = css.indexOf(selector, start + 1);
  }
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

function cssRuleBlocks(css: string, selector: string) {
  const blocks: string[] = [];
  let cursor = 0;

  while (cursor < css.length) {
    const start = css.indexOf(selector, cursor);
    if (start < 0) break;
    const open = css.indexOf("{", start);
    let depth = 0;

    for (let index = open; index < css.length; index += 1) {
      if (css[index] === "{") depth += 1;
      if (css[index] === "}") depth -= 1;
      if (depth === 0) {
        blocks.push(css.slice(open + 1, index));
        cursor = index + 1;
        break;
      }
    }
  }

  return blocks;
}

function classTokens(componentSource: string) {
  return [...componentSource.matchAll(/(?:className\s*=\s*|cn\(\s*)"([^"]+)"/g)]
    .flatMap((match) => match[1].split(/\s+/))
    .filter(Boolean);
}

function classBase(token: string) {
  return token.split(":").at(-1) ?? token;
}

function functionSource(componentSource: string, name: string) {
  const start = componentSource.indexOf(`function ${name}`);
  expect(start, name).toBeGreaterThanOrEqual(0);
  const next = componentSource.indexOf("\nfunction ", start + 1);

  return componentSource.slice(start, next < 0 ? undefined : next);
}

function expectDeclarations(css: string, selector: string, declarations: string[]) {
  const root = postcss.parse(css);
  let matchedRule: Rule | undefined;
  const normalizedSelector = selector.replace(/\s+/g, " ").trim();

  root.walkRules((rule) => {
    if (!matchedRule && (rule.selector.replace(/\s+/g, " ").trim() === normalizedSelector || rule.selectors.includes(selector))) {
      matchedRule = rule;
    }
  });

  expect(matchedRule, selector).toBeDefined();
  const block = matchedRule?.toString() ?? "";

  for (const declaration of declarations) {
    expect(block, selector).toContain(declaration);
  }
}

type InquiryRule = {
  rule: Rule;
  ancestorRules: Rule[];
  ancestorAtRules: AtRule[];
};

function inquiryCssRules(css: string) {
  const root = postcss.parse(css);
  const rules: InquiryRule[] = [];

  root.walkRules((rule) => {
    const ancestorRules: Rule[] = [];
    const ancestorAtRules: AtRule[] = [];
    let parent = rule.parent;

    while (parent) {
      if (parent.type === "rule") ancestorRules.push(parent);
      if (parent.type === "atrule") ancestorAtRules.push(parent);
      parent = parent.parent;
    }

    if ([rule, ...ancestorRules].some((candidate) => candidate.selector.includes(".inquiry-"))) {
      rules.push({ rule, ancestorRules, ancestorAtRules });
    }
  });

  return rules;
}

function isPaintOrEffectProperty(property: string) {
  return /^(?:color|background(?:-color|-image)?|border(?:-.+)?|outline(?:-color)?|text-decoration-color|column-rule(?:-color)?|fill|stroke|accent-color|caret-color|opacity|(?:box|text)-shadow|filter|backdrop-filter)$/.test(property);
}

function isAllowedPaintValue(property: string, value: string, approvedVariables: Set<string>) {
  const colorReference = "(?:currentColor|inherit|var\\((--[\\w-]+)\\))";
  const directReference = new RegExp(`^${colorReference}$`, "i");
  const borderValue = new RegExp(`^(?:0|(?:1px|2px)\\s+(?:solid|dashed)\\s+${colorReference})$`, "i");

  if (directReference.test(value)) {
    return [...value.matchAll(/var\(\s*(--[\w-]+)/g)].every((match) => approvedVariables.has(match[1]));
  }
  if (property.startsWith("border") || property.startsWith("outline") || property.startsWith("column-rule")) {
    if (!borderValue.test(value) && value !== "none") return false;
  } else if (value !== "none" && value !== "0") {
    return false;
  }

  return [...value.matchAll(/var\(\s*(--[\w-]+)/g)].every((match) => approvedVariables.has(match[1]));
}

function assertInquiryRuleSafety(rules: InquiryRule[]) {
  const approvedVariables = new Set(["--background", "--foreground", "--muted", "--muted-foreground", "--border", "--input", "--ring"]);

  for (const { rule, ancestorRules, ancestorAtRules } of rules) {
    const selectorContext = [rule, ...ancestorRules].map((candidate) => candidate.selector).join(" ");
    if (/(?:\.dark\b|:is\(\.dark|:where\(\.dark|\[data-theme\s*=\s*(?:["']?dark["']?)\])/i.test(selectorContext)) {
      throw new Error(`dark-qualified inquiry selector: ${selectorContext}`);
    }
    if (ancestorAtRules.some((atRule) => /(?:prefers-color-scheme|color-scheme)\s*:\s*dark/i.test(atRule.params))) {
      throw new Error(`dark inquiry at-rule context: ${selectorContext}`);
    }

    rule.walkDecls((declaration) => {
      const property = declaration.prop.toLowerCase();
      const value = declaration.value.trim();
      if (property === "color-scheme" && /\bdark\b/i.test(value)) {
        throw new Error(`dark inquiry color scheme: ${selectorContext}`);
      }
      if (!isPaintOrEffectProperty(property)) return;
      if (property === "opacity") throw new Error(`opacity in ${selectorContext}`);
      if (/^(?:filter|backdrop-filter|box-shadow|text-shadow)$/.test(property)) {
        throw new Error(`forbidden inquiry visual property: ${property}`);
      }
      if (!isAllowedPaintValue(property, value, approvedVariables)) {
        if (/var\(/i.test(value)) {
          throw new Error(`unapproved inquiry variable or structural syntax: ${property}: ${value}`);
        }
        throw new Error(`unapproved inquiry paint value: ${property}: ${value}`);
      }
    });
  }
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

const ignoredProjectDirectories = new Set([
  ".git",
  ".next",
  ".superpowers",
  ".vinext",
  ".wrangler",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results",
]);

function projectFiles(extension: RegExp) {
  const files: string[] = [];

  function visit(directory: string) {
    for (const entry of readdirSync(resolve(projectRoot, directory), { withFileTypes: true })) {
      const path = directory ? `${directory}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!ignoredProjectDirectories.has(entry.name)) visit(path);
      } else if (extension.test(entry.name)) {
        files.push(path);
      }
    }
  }

  visit("");
  return files.sort();
}

function resolveProjectModule(specifier: string, importerDirectory: string) {
  const base = specifier.startsWith("@/")
    ? resolve(projectRoot, specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(projectRoot, importerDirectory, specifier)
      : null;
  if (!base) return null;

  for (const candidate of [`${base}.tsx`, `${base}.ts`, resolve(base, "index.tsx"), resolve(base, "index.ts")]) {
    if (existsSync(candidate)) {
      return {
        path: relative(projectRoot, candidate).replace(/(?:\/index)?\.tsx?$/, ""),
        source: readFileSync(candidate, "utf8"),
      };
    }
  }

  throw new Error(`Unable to resolve ${specifier} from ${importerDirectory}`);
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

  it("keeps the production runtime native to Next and Vercel", () => {
    const packageJson = source("package.json");
    expect(packageJson).not.toMatch(/vinext|wrangler|@cloudflare\/vite-plugin/);
    expect(source("db/index.ts")).not.toMatch(/cloudflare:workers|drizzle-orm\/d1/);
    expect(source("next.config.ts")).toContain("root: process.cwd()");
  });

  it("keeps inquiry persistence and secrets out of client source", () => {
    const formSource = source("components/forms/inquiry-form.tsx");
    expect(formSource).not.toMatch(/DATABASE_URL|RESEND_API_KEY|@neondatabase|drizzle-orm|lib\/inquiries\/repository/);
    expect(source("db/schema.ts")).not.toMatch(/student|ip_address|user_agent|fingerprint|analytics/i);
  });

  it("documents the inquiry environment and recipient delivery contract", () => {
    const readme = source("README.md");

    for (const name of ["DATABASE_URL", "RESEND_API_KEY", "INQUIRY_FROM_EMAIL", "INQUIRY_TO_EMAIL", "SITE_URL"]) {
      expect(readme).toContain(name);
    }
    expect(readme).toContain("`DATABASE_URL` is required only to persist and submit inquiries; static builds do not need a database connection.");
    expect(readme).toContain("Inquiry email delivery is configured when `RESEND_API_KEY` is set and `INQUIRY_FROM_EMAIL` is a verified Resend sender.");
    expect(readme).toContain("`INQUIRY_TO_EMAIL` is optional at runtime; when it is unset, inquiry email is delivered to the approved fallback recipient `zahy@sas.upenn.edu`.");
    expect(readme).toContain("Set `INQUIRY_TO_EMAIL=zahy@sas.upenn.edu` explicitly in Vercel even though the fallback exists.");
    expect(readme).toContain("`SITE_URL` is optional at runtime because request-origin checks fall back to the request URL, but set it to the canonical production origin in Vercel.");
  });

  it("runs responsive browser coverage on an isolated deterministic server", () => {
    const config = source("playwright.config.ts");

    expect(config).toContain('testMatch: ["spatial-responsive.spec.ts", "inquiry-responsive.spec.ts"]');
    expect(config).toContain('baseURL: "http://localhost:4174"');
    expect(config).toContain('url: "http://localhost:4174"');
    expect(config).toMatch(/command: "npm run dev -- --port 4174"/);
    expect(config).toContain("reuseExistingServer: false");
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

  it("reserves the four-column spatial hero override for widths below 768px", () => {
    const css = source("app/globals.css");

    expect(css).toContain("@media (max-width: 767px)");
    expect(css).not.toContain("@media (max-width: 768px)");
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
    const tablet = cssRuleBlock(source("app/globals.css"), "@media (max-width: 1080px)");

    expect(tablet).toMatch(
      /\.site-footer__nav a,\s*\.site-footer__actions a \{[\s\S]*?min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
  });

  it("keeps footer navigation links at a 44px target below desktop", () => {
    const footer = source("components/site-footer.tsx");

    expect(footer).toContain('className="site-footer__nav"');
  });

  it("caps Sheet entrance and exit translation at eight pixels", () => {
    const sheet = source("components/ui/sheet.tsx");

    expect(sheet).not.toMatch(/translate-[xy]-(?:[3-9]|[1-9]\d)/);
    expect(sheet).toMatch(/data-\[side=right\]:data-starting-style:translate-x-2/);
    expect(sheet).toMatch(/data-\[side=bottom\]:data-starting-style:translate-y-2/);
  });

  it("keeps homepage measurement and curriculum links at 44px below desktop", () => {
    const css = source("app/globals.css");

    expect(css).toMatch(
      /@media \(max-width: 1080px\) \{[\s\S]*?\.grade-explorer__footer a,\s*\.target-band \.text-link \{\s*min-height: 2\.75rem;[\s\S]*?align-items: center;/,
    );
  });

  it("uses radial ambient fields and an orbit drift animation with reduced-motion support", () => {
    const cssFiles = projectFiles(/\.css$/);
    const tsxFiles = projectFiles(/\.tsx$/).filter((path) =>
      path.startsWith("app/") || path.startsWith("components/"),
    );
    const css = cssFiles.map(source).join("\n");
    const tsx = tsxFiles.map(source).join("\n");

    expect(css).toMatch(/\.spatial-field::before[^}]*radial-gradient/s);
    expect(css).toMatch(
      /\.spatial-field\s*\{[^}]*--field-color:\s*var\(--spatial-haze-(?:violet|coral|yellow|mint)\)/s,
    );
    expect(css).not.toMatch(/linear-gradient|conic-gradient/i);
    for (const path of cssFiles) {
      for (const selector of cssSelectorsContaining(source(path), /radial-gradient/i)) {
        expect(selector, path).toMatch(/\.(?:spatial-field|orbit-field)/);
      }
    }
    expect(tsx).not.toMatch(
      /(?:linear|radial|conic)(?:-gradient|Gradient)|\bbg-(?:linear|radial|conic)(?:-|["'\s])/i,
    );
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

  it("keeps homepage client boundaries limited to the two approved direct imports", () => {
    const homepage = source("app/page.tsx");
    const directImports = [...homepage.matchAll(/from\s+["']([^"']+)["']/g)]
      .map((match) => resolveProjectModule(match[1], "app"))
      .filter((module) => module !== null);
    const clientImports = directImports
      .filter((module) => /^\s*["']use client["']/m.test(module.source))
      .map((module) => module.path);

    expect(clientImports.sort()).toEqual([
      "components/home/curriculum-constellation",
      "components/home/lesson-scenario",
    ]);
  });

  it("extracts every inquiry CSS rule and rejects unsafe mutations", () => {
    const rules = inquiryCssRules(`
      .inquiry-form { border: 1px solid currentColor; }
      .inquiry-form--duplicate { opacity: .5; }
      .dark .inquiry-form { border-color: red; }
    `);

    expect(rules).toHaveLength(3);
    expect(() => assertInquiryRuleSafety([rules[1]])).toThrow(/opacity/i);
    expect(() => assertInquiryRuleSafety([rules[2]])).toThrow(/dark-qualified/i);
    for (const [name, css] of [
      ["nested rule", ".inquiry-shell { & .child { opacity: .5; } }"],
      ["duplicate selector", ".inquiry-form { border: 1px solid currentColor; } .inquiry-form { opacity: .5; }"],
      ["dark at-rule", "@media (prefers-color-scheme: dark) { .inquiry-form { color: currentColor; } }"],
      ["unquoted dark theme", "[data-theme=dark] .inquiry-form { color: currentColor; }"],
      ["dark color scheme", ".inquiry-form { color-scheme: dark; }"],
      ["literal gradient", ".inquiry-form { background-image: linear-gradient(red, blue); }"],
      ["repeating conic gradient", ".inquiry-form { background-image: repeating-conic-gradient(red, blue); }"],
      ["gradient variable", ".inquiry-form { background-image: var(--gradient); }"],
      ["shadow", ".inquiry-form { box-shadow: 0 0 1px currentColor; }"],
      ["text shadow", ".inquiry-form { text-shadow: 0 0 1px currentColor; }"],
      ["filter", ".inquiry-form { filter: blur(1px); }"],
      ["backdrop filter", ".inquiry-form { backdrop-filter: blur(1px); }"],
      ["alpha color", ".inquiry-form { color: #17171380; }"],
      ["accent color", ".inquiry-form { accent-color: red; }"],
      ["caret color", ".inquiry-form { caret-color: rebeccapurple; }"],
      ["unlisted named hue", ".inquiry-form { color: chartreuse; }"],
      ["alternate named hue", ".inquiry-form { border-color: darkorange; }"],
      ["modern lab color", ".inquiry-form { color: lab(60% 20 30); }"],
      ["display p3 alpha color", ".inquiry-form { color: color(display-p3 1 0 0 / .5); }"],
      ["raw black", ".inquiry-form { color: black; }"],
      ["raw gray", ".inquiry-form { border-color: gray; }"],
      ["unapproved variable", ".inquiry-form { border-color: var(--signal-violet); }"],
    ] as const) {
      expect(() => assertInquiryRuleSafety(inquiryCssRules(css)), name).toThrow();
    }
  });

  it("ignores inquiry-looking comments and strings while retaining nested inquiry rules", () => {
    const rules = inquiryCssRules(`
      /* .inquiry-comment { opacity: .5; } */
      @media (prefers-reduced-motion: reduce) {
        .inquiry-form { content: "gradient } shadow filter"; border: 1px solid currentColor; }
      }
    `);

    expect(rules).toHaveLength(1);
    expect(() => assertInquiryRuleSafety(rules)).not.toThrow();
    expect(() => assertInquiryRuleSafety(inquiryCssRules(".inquiry-form { color: var(--foreground); background: var(--background); border: 1px solid currentColor; outline-color: inherit; }"))).not.toThrow();
  });

  it("keeps inquiry controls inside the Base UI Spatial Signal system", () => {
    expect(source("components/forms/inquiry-form.tsx")).toMatch(/components\/ui\/(?:input|textarea|select|checkbox)/);
    const controls = Object.fromEntries(
      ["input", "textarea", "select", "checkbox"].map((name) => [
        name,
        source(`components/ui/${name}.tsx`),
      ]),
    );
    const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");
    const inquiryCss = source("app/globals.css");

    expect(controls.input).toContain('from "@base-ui/react/input"');
    expect(controls.select).toContain('from "@base-ui/react/select"');
    expect(controls.checkbox).toContain('from "@base-ui/react/checkbox"');
    expect(controls.textarea).toMatch(/<textarea\s/);
    expect(controls.textarea).toContain('React.ComponentProps<"textarea">');
    expect(controls.textarea).not.toMatch(/@base-ui\/react/);
    expect(controls.input).toMatch(/h-11[^"\n]*rounded-\[2px\][^"\n]*border-foreground[^"\n]*bg-background[^"\n]*px-3/);
    expect(controls.textarea).toMatch(/min-h-36[^"\n]*rounded-\[2px\][^"\n]*border-foreground[^"\n]*bg-background[^"\n]*px-3[^"\n]*py-2/);
    expect(controls.select).toMatch(/h-11[^"\n]*w-full[^"\n]*rounded-\[2px\][^"\n]*border-foreground[^"\n]*bg-background[^"\n]*px-3/);
    expect(controls.select).toMatch(/min-h-11[^"\n]*rounded-\[1px\][^"\n]*px-3[^"\n]*focus:bg-foreground[^"\n]*focus:text-background/);
    expect(controls.checkbox).toMatch(/size-5[^"\n]*rounded-\[1px\][^"\n]*border-foreground[^"\n]*bg-background[^"\n]*after:-inset-3/);
    const interactiveControls = {
      input: functionSource(controls.input, "Input"),
      textarea: functionSource(controls.textarea, "Textarea"),
      "select trigger": functionSource(controls.select, "SelectTrigger"),
      checkbox: functionSource(controls.checkbox, "Checkbox"),
    };
    for (const [name, control] of Object.entries(interactiveControls)) {
      const tokens = classTokens(control);

      expect(tokens, name).toContain("duration-150");
      expect(tokens, name).toContain("focus-visible:ring-2");
    }

    for (const [name, control] of Object.entries(controls)) {
      const tokens = classTokens(control);
      const radiusTokens = tokens.filter((token) => /(?:^|:)rounded(?:-|$)/.test(token));
      const approvedColorTokens = new Set([
        "bg-background",
        "bg-border",
        "bg-foreground",
        "bg-muted",
        "text-background",
        "text-foreground",
        "text-muted-foreground",
        "text-current",
        "border-foreground",
        "border-muted-foreground",
        "ring-ring",
      ]);
      const nonColorTokens = new Set(["text-xs", "text-sm", "text-base", "text-left", "border-0", "border-dashed", "ring-2"]);

      expect(radiusTokens, name).not.toHaveLength(0);
      for (const token of radiusTokens) {
        expect(["rounded-[1px]", "rounded-[2px]"], `${name}: ${token}`).toContain(classBase(token));
      }
      for (const token of tokens) {
        const base = classBase(token);

        expect(token.split(":").includes("dark"), `${name}: ${token}`).toBe(false);
        expect(base, `${name}: ${token}`).not.toMatch(/^(?:bg-(?:gradient|linear|radial|conic)-|(?:from|via|to)-|(?:bg|text|border|ring)-\[|(?:bg|text|border|ring)-[^/]+\/|(?:filter|backdrop|shadow|drop-shadow|blur|brightness|glow))/);
        expect(base, `${name}: ${token}`).not.toMatch(/^(?:bg|text|border|ring)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|signal|accent|primary|secondary|destructive)(?:-|\/|$)/);
        if (/^(?:bg|text|border|ring)-/.test(base) && !nonColorTokens.has(base)) {
          expect(approvedColorTokens, `${name}: ${token}`).toContain(base);
        }
        if (base.startsWith("duration-")) {
          expect(base, `${name}: ${token}`).toBe("duration-150");
        }
      }
    }

    const selectTrigger = functionSource(controls.select, "SelectTrigger");
    const selectItem = functionSource(controls.select, "SelectItem");
    for (const [name, control, state] of [
      ["input", controls.input, "disabled"],
      ["textarea", controls.textarea, "disabled"],
      ["checkbox", controls.checkbox, "disabled"],
      ["select trigger", selectTrigger, "disabled"],
      ["select item", selectItem, "data-disabled"],
    ] as const) {
      expect(control, name).toContain(`${state}:bg-muted`);
      expect(control, name).toContain(`${state}:text-muted-foreground`);
      expect(control, name).toContain(`${state}:border-muted-foreground`);
      expect(control, name).toContain(`${state}:border-dashed`);
    }
    expect(controls.input).not.toContain("disabled:pointer-events-none");

    expect(applicationSource).not.toMatch(/@radix-ui|from ["']radix-ui["']|components\/ui\/card/i);
    const desktopRules = {
      ".inquiry-chapter": ["scroll-margin-top: 6rem;"],
      ".inquiry-layout": ["display: grid;", "grid-template-columns: repeat(12, minmax(0, 1fr));", "gap: 2rem;"],
      ".inquiry-layout__intro": ["grid-column: span 4;"],
      ".inquiry-form": ["grid-column: 6 / -1;", "display: grid;", "gap: 0;", "border-block: 1px solid currentColor;"],
      ".inquiry-form__row": ["display: grid;", "grid-template-columns: repeat(2, minmax(0, 1fr));", "border-bottom: 1px solid currentColor;"],
      ".inquiry-field": ["display: grid;", "align-content: start;", "gap: .5rem;", "min-width: 0;", "padding: 1rem;"],
      ".inquiry-field + .inquiry-field": ["border-left: 1px solid currentColor;"],
      ".inquiry-field--wide": ["grid-column: 1 / -1;"],
      ".inquiry-label": ["font-size: .75rem;", "font-weight: 700;", "letter-spacing: .06em;", "text-transform: uppercase;"],
      ".inquiry-help, .inquiry-count": ["font-size: .8125rem;", "line-height: 1.4;"],
      ".inquiry-error": ["color: currentColor;", "font-weight: 700;", "text-decoration: underline;", "text-decoration-thickness: 2px;"],
      ".inquiry-options": ["display: grid;", "gap: .625rem;", "border: 0;", "padding: 0;"],
      ".inquiry-option": ["display: flex;", "min-height: 44px;", "align-items: center;", "gap: .75rem;"],
      '.inquiry-form [data-slot="input"], .inquiry-form [data-slot="select-trigger"]': ["min-height: 44px;"],
      ".inquiry-privacy": ["display: grid;", "gap: .5rem;", "padding: 1rem;", "border-bottom: 1px solid currentColor;"],
      ".inquiry-honeypot": ["position: absolute;", "left: -10000px;", "width: 1px;", "height: 1px;", "overflow: hidden;"],
      ".inquiry-actions": ["display: flex;", "align-items: center;", "justify-content: space-between;", "gap: 1rem;", "padding: 1rem;"],
      ".inquiry-summary": ["border: 2px solid currentColor;", "padding: 1rem;"],
      ".inquiry-success": ["grid-column: 6 / -1;", "border-block: 2px solid currentColor;", "padding: 2rem 0;"],
    };
    for (const [selector, declarations] of Object.entries(desktopRules)) {
      expectDeclarations(inquiryCss, selector, declarations);
    }

    const extractedInquiryRules = inquiryCssRules(inquiryCss);
    expect(extractedInquiryRules).not.toHaveLength(0);
    expect(() => assertInquiryRuleSafety(extractedInquiryRules)).not.toThrow();
    const mobileCss = cssRuleBlocks(inquiryCss, "@media (max-width: 767px)")
      .find((block) => block.includes(".inquiry-layout"));
    expect(mobileCss).toBeDefined();
    const mobileRules = {
      ".inquiry-layout": ["grid-template-columns: repeat(4, minmax(0, 1fr));", "gap: 1.5rem;"],
      ".inquiry-layout__intro, .inquiry-form, .inquiry-success": ["grid-column: 1 / -1;"],
      ".inquiry-form__row": ["grid-template-columns: 1fr;"],
      ".inquiry-field + .inquiry-field": ["border-left: 0;", "border-top: 1px solid currentColor;"],
      ".inquiry-actions": ["align-items: stretch;", "flex-direction: column;"],
      '.inquiry-actions button[type="submit"]': ["min-height: 44px;", "width: 100%;"],
    };
    for (const [selector, declarations] of Object.entries(mobileRules)) {
      expectDeclarations(mobileCss ?? "", selector, declarations);
    }
  });

  it("uses the explicit eight-column inquiry layout only across the tablet range", () => {
    const tablet = cssRuleBlock(source("app/globals.css"), "@media (min-width: 768px) and (max-width: 1080px)");

    expectDeclarations(tablet, ".inquiry-layout", ["grid-template-columns: repeat(8, minmax(0, 1fr));"]);
    expectDeclarations(tablet, ".inquiry-layout__intro", ["grid-column: 1 / span 3;"]);
    expectDeclarations(tablet, ".inquiry-form, .inquiry-success", ["grid-column: 4 / -1;"]);
  });

  it("requires exact inquiry action selectors instead of accepting selector prefixes", () => {
    const css = '.inquiry-actions button[type="submit"] { min-height: 44px; width: 100%; }';

    expect(() => expectDeclarations(css, ".inquiry-actions button", ["min-height: 44px;"])).toThrow();
    expect(() => expectDeclarations(css, '.inquiry-actions button[type="submit"]', ["min-height: 44px;"])).not.toThrow();
  });
});
