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

  it("uses roving tab stops and arrow keys across curriculum grade bands", () => {
    render(<CurriculumConstellation />);
    const tabs = screen.getAllByRole("tab");
    const panel = screen.getByRole("tabpanel");

    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(panel).toHaveAttribute("aria-labelledby", tabs[0].id);
    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });

    expect(tabs[1]).toHaveFocus();
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(panel).toHaveAttribute("aria-labelledby", tabs[1].id);

    fireEvent.keyDown(tabs[1], { key: "ArrowLeft" });
    expect(tabs[0]).toHaveFocus();
    fireEvent.keyDown(tabs[0], { key: "ArrowLeft" });
    expect(tabs[2]).toHaveFocus();
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
  });

  it("supports Home and End navigation for curriculum grade tabs", () => {
    render(<CurriculumConstellation />);
    const tabs = screen.getAllByRole("tab");

    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "End" });
    expect(tabs[2]).toHaveFocus();
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tabs[2], { key: "Home" });
    expect(tabs[0]).toHaveFocus();
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });
});
