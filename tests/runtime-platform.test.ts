import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const source = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("Vercel runtime", () => {
  it("uses native Next.js commands", () => {
    const pkg = JSON.parse(source("package.json"));
    expect(pkg.scripts).toMatchObject({
      dev: "next dev",
      build: "next build",
      start: "next start",
      "db:generate": "drizzle-kit generate",
      "db:migrate": "drizzle-kit migrate",
    });
  });

  it("uses a lazy Neon client without Cloudflare production imports", () => {
    expect(source("db/index.ts")).toContain("@neondatabase/serverless");
    expect(source("db/index.ts")).toContain("export function getDb()");
    expect(source("db/index.ts")).not.toMatch(/cloudflare:workers|drizzle-orm\/d1/);
    expect(source("package.json")).not.toMatch(/vinext|wrangler|@cloudflare\/vite-plugin/);
  });

  it("sets an explicit Turbopack root", () => {
    expect(source("next.config.ts")).toContain("root: process.cwd()");
  });
});
