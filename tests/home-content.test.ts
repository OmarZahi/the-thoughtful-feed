import { describe, expect, it } from "vitest";
import { audienceActions } from "../content/site";
import { homeContent } from "../content/home";

describe("homepage content", () => {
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
