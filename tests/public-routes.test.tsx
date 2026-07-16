import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "../app/about/page";
import ContactPage from "../app/contact/page";
import CurriculumPage from "../app/curriculum/page";
import FaqPage from "../app/faq/page";
import ImpactPage from "../app/impact/page";
import PartnersPage from "../app/partners/page";
import SchoolsPage from "../app/schools/page";

describe("public routes", () => {
  it.each([
    [CurriculumPage, "A curriculum for life online."],
    [SchoolsPage, "Bring thoughtful digital learning to your school."],
    [PartnersPage, "Help build the first 500-student cohort."],
    [ImpactPage, "Goals now. Evidence as we learn."],
    [AboutPage, "Built from a deeply personal question."],
    [FaqPage, "Questions deserve clear answers."],
    [ContactPage, "Start the right conversation."],
  ] as const)("renders %s without a missing-page state", (Page, heading) => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    expect(screen.queryByText(/not found/i)).not.toBeInTheDocument();
  });

  it("makes curriculum development status explicit", () => {
    render(<CurriculumPage />);
    expect(screen.getByRole("heading", { name: "Curriculum development" })).toBeVisible();
    expect(screen.getByText("Evolving framework")).toBeVisible();
  });

  it("reserves honest spaces for partners and trust signals", () => {
    render(<PartnersPage />);
    expect(screen.getByRole("heading", { name: "Founding partners" })).toBeVisible();
    expect(
      screen.getByText("Confirmed partners and supporters will appear here."),
    ).toBeVisible();
  });

  it("provides future-ready founder, team, research, and case-study modules", () => {
    render(<AboutPage />);
    expect(screen.getByRole("heading", { name: "Founder’s note" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Team and advisors" })).toBeVisible();
  });

  it("labels research and case studies as future evidence", () => {
    render(<ImpactPage />);
    expect(screen.getByRole("heading", { name: "Case studies" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Research and evaluation" })).toBeVisible();
    expect(screen.getAllByText("In development").length).toBeGreaterThanOrEqual(2);
  });
});
