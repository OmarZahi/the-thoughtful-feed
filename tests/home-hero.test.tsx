import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("attention hero", () => {
  it("states the mission and exposes stable actions", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Your attention is yours.",
      }),
    ).toBeVisible();
    expect(screen.getByText(/blended grades 4–12 curriculum/i)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Explore the curriculum" }),
    ).toHaveAttribute("href", "/curriculum");
    expect(
      screen.getByRole("link", { name: "Bring it to your school" }),
    ).toHaveAttribute("href", "/schools#inquiry");
    expect(document.querySelector(".neural-experience")).toBeInTheDocument();
    expect(document.querySelector("canvas.neural-field--journey")).toBeInTheDocument();
    expect(screen.getByText("Inside the network")).toBeVisible();
  });
});
