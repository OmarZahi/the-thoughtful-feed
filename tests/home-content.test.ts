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
});
