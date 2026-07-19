import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";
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

  it("separates targets from evidence and states the privacy guardrail", () => {
    render(<HomePage />);

    expect(screen.getAllByText("First-year target")).toHaveLength(2);
    expect(screen.getByText(/targets, not verified outcomes/i)).toBeVisible();
    expect(screen.getByText(/public site does not collect student responses/i)).toBeVisible();
    expect(screen.getByText(/evidence will be labeled as such when it exists/i)).toBeVisible();
  });

  it("ends with equal school and partner actions", () => {
    render(<HomePage />);
    const closing = screen.getByRole("navigation", { name: "Choose how to take part" });
    const schools = closing.querySelector<HTMLAnchorElement>('a[href="/schools#inquiry"]');
    const partners = closing.querySelector<HTMLAnchorElement>('a[href="/partners#inquiry"]');

    expect(schools).toHaveTextContent("For schools");
    expect(partners).toHaveTextContent("For partners");
    expect(schools?.className).toBe(partners?.className);
  });
});
