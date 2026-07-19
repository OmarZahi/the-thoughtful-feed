import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("homepage client boundary", () => {
  const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

  it("keeps the route server-rendered and limits the homepage to two client islands", () => {
    expect(read("app/page.tsx")).not.toMatch(/^["']use client["']/);
    expect(read("components/home/lesson-scenario.tsx")).toMatch(/^["']use client["']/);
    expect(read("components/home/curriculum-constellation.tsx")).toMatch(
      /^["']use client["']/,
    );
    expect(read("app/page.tsx")).not.toContain("NeuralHome");
  });
});
