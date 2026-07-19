import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { audienceActions } from "../content/site";
import { homeContent } from "../content/home";

describe("homepage content", () => {
  it("keeps the approved hero title in one content source", () => {
    const heroSource = readFileSync(
      resolve(process.cwd(), "components/home/home-hero.tsx"),
      "utf8",
    );

    expect(homeContent.hero.title).toBe("Your attention has a shape.");
    expect(heroSource).toContain("title={homeContent.hero.title}");
    expect(heroSource).not.toContain('title="Your attention has a shape."');
  });

  it("keeps goals and achievements unambiguous", () => {
    expect(homeContent.targets).toEqual([
      { value: 5, label: "pilot schools", qualifier: "first-year target" },
      { value: 500, label: "students", qualifier: "first-year target" },
    ]);
  });

  it("exposes all shared audience actions", () => {
    expect(audienceActions.map((action) => action.label)).toEqual([
      "For schools",
      "For partners",
      "For collaborators",
    ]);
  });

  it("keeps every capability and pause prompt in the shared framework", () => {
    expect(homeContent.capabilities.map((capability) => capability.title)).toEqual([
      "Healthy digital habits",
      "Digital judgment",
      "Online safety and well-being",
      "Media and algorithmic literacy",
    ]);
    expect(homeContent.pausePrompts).toEqual([
      "What am I feeling?",
      "What is influencing me?",
      "What do I want to do next?",
    ]);
  });
});
