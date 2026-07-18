import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("civic grid hero", () => {
  it("states the program plainly and gives schools and partners equal entry", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Your attention is yours.",
      }),
    ).toBeVisible();
    expect(screen.getByText(/practical classroom lessons and workshops/i)).toBeVisible();
    const pathways = within(screen.getByRole("navigation", { name: "Choose your path" }));
    const schoolsLink = pathways.getByRole("link", { name: "For schools" });
    const partnersLink = pathways.getByRole("link", { name: "For partners" });

    expect(schoolsLink).toHaveAttribute("href", "/schools");
    expect(partnersLink).toHaveAttribute("href", "/partners");
    expect(schoolsLink.className).toBe(partnersLink.className);
    expect(document.querySelector("canvas")).not.toBeInTheDocument();
    expect(document.querySelector(".neural-experience")).not.toBeInTheDocument();
  });
});
