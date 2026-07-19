import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurriculumConstellation } from "../components/home/curriculum-constellation";
import { LessonScenario } from "../components/home/lesson-scenario";

describe("homepage learning sections", () => {
  it("uses a single-select radio group for the lesson decision", () => {
    render(<LessonScenario />);

    expect(document.querySelector(".lesson-stage")).toHaveAttribute("data-tone", "mint");
    expect(document.querySelector(".lesson-feedback")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("radiogroup", { name: "Choose a first move" })).toBeVisible();
    expect(screen.getAllByRole("radio")).toHaveLength(2);

    fireEvent.click(
      screen.getByRole("radio", {
        name: "Pause, check consent, and do not amplify it",
      }),
    );

    expect(screen.getByText("A pause protects everyone involved.")).toBeVisible();
    expect(screen.getByText(/reduced harm/i)).toBeVisible();
    expect(screen.getByRole("radio", { name: /Pause, check consent/i })).toBeChecked();

    fireEvent.click(
      screen.getByRole("radio", { name: "Repost it before it disappears" }),
    );
    expect(screen.getByRole("radio", { name: "Repost it before it disappears" })).toBeChecked();
  });

  it("explores curriculum examples across grade bands", () => {
    render(<CurriculumConstellation />);

    expect(screen.getByText("Emotions, attention, and healthy routines")).toBeVisible();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    fireEvent.click(screen.getByRole("tab", { name: "Grades 9–12" }));
    expect(screen.getByText("Self-regulation and intentional technology use")).toBeVisible();
    expect(screen.getByText("Persuasive design and civic media literacy")).toBeVisible();
    expect(screen.getAllByRole("row")).toHaveLength(5);
  });

  it("uses roving tab stops and arrow keys across curriculum grade bands", async () => {
    render(<CurriculumConstellation />);
    const tabs = screen.getAllByRole("tab");
    const panel = screen.getByRole("tabpanel");

    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(panel).toHaveAttribute("aria-labelledby", tabs[0].id);
    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });

    await waitFor(() => {
      expect(tabs[1]).toHaveFocus();
      expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
      expect(tabs[1]).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", tabs[1].id);
    });

    fireEvent.keyDown(tabs[1], { key: "ArrowLeft" });
    await waitFor(() => expect(tabs[0]).toHaveFocus());
    fireEvent.keyDown(tabs[0], { key: "ArrowLeft" });
    await waitFor(() => {
      expect(tabs[2]).toHaveFocus();
      expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    });
  });

  it("supports Home and End navigation for curriculum grade tabs", async () => {
    render(<CurriculumConstellation />);
    const tabs = screen.getAllByRole("tab");

    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "End" });
    await waitFor(() => {
      expect(tabs[2]).toHaveFocus();
      expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    });

    fireEvent.keyDown(tabs[2], { key: "Home" });
    await waitFor(() => {
      expect(tabs[0]).toHaveFocus();
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    });
  });
});
