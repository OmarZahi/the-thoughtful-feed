import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("homepage client boundary", () => {
  it("keeps the route server-rendered and removes the neural client root", () => {
    const source = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");

    expect(source).not.toMatch(/^\s*["']use client["']/m);
    expect(source).not.toContain("NeuralHome");
  });
});
