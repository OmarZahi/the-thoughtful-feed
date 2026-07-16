import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LivingSignalStory } from "../components/home/living-signal-story";
import { NeuralExperience } from "../components/home/neural-experience";
import { PauseExperience } from "../components/home/pause-experience";

describe("pause experience", () => {
  it("turns a noisy feed into three reflection prompts", () => {
    render(<PauseExperience />);

    const control = screen.getByRole("button", { name: "Pause the feed" });
    expect(control).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(control);

    expect(control).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("What am I feeling?")).toBeVisible();
    expect(screen.getByText("What is influencing me?")).toBeVisible();
    expect(screen.getByText("What do I want to do next?")).toBeVisible();
  });

  it("shares its paused state with the neural experience", () => {
    const { container } = render(
      <NeuralExperience>
        <LivingSignalStory />
      </NeuralExperience>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pause the feed" }));

    expect(container.querySelector(".neural-experience")).toHaveAttribute(
      "data-paused",
      "true",
    );
  });
});
