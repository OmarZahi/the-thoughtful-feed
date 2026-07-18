import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AudiencePathways } from "../components/home/audience-pathways";
import { FirstYearGoals } from "../components/home/first-year-goals";

describe("homepage goals and pathways", () => {
  it("labels early goals honestly and gives each audience a next step", () => {
    render(
      <>
        <FirstYearGoals />
        <AudiencePathways />
      </>,
    );

    expect(screen.getAllByText("First-year target")).toHaveLength(2);
    expect(screen.getByText("5")).toBeVisible();
    expect(screen.getByText("500")).toBeVisible();
    expect(screen.getByRole("link", { name: "For schools" })).toHaveAttribute(
      "href",
      "/schools#inquiry",
    );
    expect(screen.getByRole("link", { name: "For partners" })).toHaveAttribute(
      "href",
      "/partners#inquiry",
    );
    expect(screen.getByText("Curriculum development council")).toBeVisible();
    expect(screen.getByText("Founder, team, and advisors")).toBeVisible();
    expect(document.querySelectorAll("[data-metric]")).toHaveLength(2);
    expect(document.querySelector(".target-band")).toHaveAttribute("data-tone", "violet");
    expect(document.querySelectorAll("[data-audience]")).toHaveLength(3);
    expect(document.querySelectorAll("[data-audience-primary]")).toHaveLength(2);
    expect(document.querySelector("[data-audience='collaborator']")).not.toHaveAttribute(
      "data-audience-primary",
    );
  });
});
