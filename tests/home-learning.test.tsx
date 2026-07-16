import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { LessonScenario } from "../components/home/lesson-scenario";
import { NeuralExperience } from "../components/home/neural-experience";

describe("homepage learning sections", () => {
  it("lets a visitor try a real lesson decision", () => {
    const { container } = render(
      <NeuralExperience>
        <LessonScenario />
      </NeuralExperience>,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Pause, check consent, and do not amplify it",
      }),
    );

    expect(screen.getByText("A pause protects everyone involved.")).toBeVisible();
    expect(screen.getByText(/reduced harm/i)).toBeVisible();
    expect(container.querySelector(".neural-experience")).toHaveAttribute(
      "data-choice",
      "thoughtful",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Repost it before it disappears" }),
    );
    expect(container.querySelector(".neural-experience")).toHaveAttribute(
      "data-choice",
      "reactive",
    );
  });

  it("explores curriculum examples across grade bands", () => {
    render(<CurriculumConstellation />);

    expect(screen.getByText("Emotions, attention, and healthy routines")).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "Grades 9–12" }));
    expect(screen.getByText("Self-regulation and intentional technology use")).toBeVisible();
    expect(screen.getByText("Persuasive design and civic media literacy")).toBeVisible();
    expect(
      screen
        .getAllByRole("article")
        .slice(0, 4)
        .every((article) => article.hasAttribute("data-pathway")),
    ).toBe(true);
  });
});
