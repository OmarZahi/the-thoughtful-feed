import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("civic grid hero", () => {
  it("states the program plainly and gives schools and partners equal entry", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Pause. Notice. Choose.",
      }),
    ).toBeVisible();
    expect(document.querySelector(".home-hero__stage")).toHaveAttribute("data-tone", "coral");
    expect(document.querySelector("[data-home-signal]")).toHaveTextContent("Ⅱ");
    expect(document.querySelectorAll(".signal-procession__token")).toHaveLength(7);
    expect(document.querySelectorAll(".capability-row")).toHaveLength(4);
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
