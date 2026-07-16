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

  it("exposes both primary audience actions", () => {
    expect(audienceActions.map((action) => action.label)).toEqual([
      "Bring it to your school",
      "Fund the first 500",
    ]);
  });
});
