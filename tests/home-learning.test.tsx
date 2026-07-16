import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { LessonScenario } from "../components/home/lesson-scenario";

describe("homepage learning sections", () => {
  it("lets a visitor try a real lesson decision", () => {
    render(<LessonScenario />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Pause, check consent, and do not amplify it",
      }),
    );

    expect(screen.getByText("A pause protects everyone involved.")).toBeVisible();
    expect(screen.getByText(/reduced harm/i)).toBeVisible();
  });

  it("explores curriculum examples across grade bands", () => {
    render(<CurriculumConstellation />);

    expect(screen.getByText("Emotions, attention, and healthy routines")).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "Grades 9–12" }));
    expect(screen.getByText("Self-regulation and intentional technology use")).toBeVisible();
    expect(screen.getByText("Persuasive design and civic media literacy")).toBeVisible();
  });
});
