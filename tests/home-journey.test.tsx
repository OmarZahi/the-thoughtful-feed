import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("complete homepage journey", () => {
  it("presents the mission, experience, program, goals, and next steps", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "Your attention is yours." })).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: /the feed moves fast.*young people can learn to pause/i,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Practice the pause before it matters." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: "Four capacities. One connected life online.",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "The first signal we want to create." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "A healthier online life takes all of us." }),
    ).toBeVisible();
    expect(document.querySelectorAll("canvas.neural-field--journey")).toHaveLength(1);
    const legacySignalSelector = [".signal", "field"].join("-");
    expect(document.querySelector(legacySignalSelector)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/repair neurons|fix the frontal cortex/i);
  });
});
