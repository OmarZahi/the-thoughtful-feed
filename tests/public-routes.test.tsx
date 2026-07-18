import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "../app/about/page";
import ContactPage from "../app/contact/page";
import CurriculumPage from "../app/curriculum/page";
import FaqPage from "../app/faq/page";
import ImpactPage from "../app/impact/page";
import PartnersPage from "../app/partners/page";
import SchoolsPage from "../app/schools/page";
import HomePage from "../app/page";

describe("public routes", () => {
  it.each([
    HomePage,
    CurriculumPage,
    SchoolsPage,
    PartnersPage,
    ImpactPage,
    AboutPage,
    FaqPage,
    ContactPage,
  ])("makes the shared main target programmatically focusable", (Page) => {
    const { container } = render(<Page />);

    expect(container.querySelectorAll("#main-content")).toHaveLength(1);
    expect(container.querySelector("main#main-content")).toHaveAttribute("tabindex", "-1");
  });

  it.each([
    [CurriculumPage, "Practical learning for life online."],
    [SchoolsPage, "A pilot built around your school."],
    [PartnersPage, "Build the first cohort with us."],
    [ImpactPage, "Targets first. Evidence when it exists."],
    [AboutPage, "Why this work exists."],
    [FaqPage, "Clear answers about an evolving program."],
    [ContactPage, "Start a focused conversation."],
  ] as const)("renders %s without a missing-page state", (Page, heading) => {
    const { container } = render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    expect(screen.queryByText(/not found/i)).not.toBeInTheDocument();

    const levels = [...container.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
      (element) => Number(element.tagName.slice(1)),
    );
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels.every((level, index) => index === 0 || level <= levels[index - 1] + 1)).toBe(
      true,
    );
  });

  it.each([
    [CurriculumPage, "violet", "04"],
    [SchoolsPage, "yellow", "05"],
    [PartnersPage, "coral", "↗"],
    [ImpactPage, "violet", "500"],
    [AboutPage, "mint", "Ⅱ"],
    [FaqPage, "yellow", "?"],
    [ContactPage, "coral", "↗"],
  ] as const)("gives %s a Human Signal page field", (Page, tone, mark) => {
    const { container } = render(<Page />);
    expect(container.querySelector(`.page-intro[data-page-tone="${tone}"]`)).toBeInTheDocument();
    expect(container.querySelector(".page-intro__mark")).toHaveTextContent(mark);
  });

  it.each([
    [CurriculumPage, "curriculum", ["violet", "yellow", "ink"]],
    [SchoolsPage, "schools", ["yellow", "mint", "coral"]],
    [PartnersPage, "partners", ["coral", "violet", "ink"]],
  ] as const)("applies Human Signal bands to %s", (Page, route, tones) => {
    const { container } = render(<Page />);
    const main = container.querySelector(`main[data-route="${route}"]`);
    expect(main).toBeInTheDocument();
    for (const tone of tones) expect(main?.querySelector(`[data-tone="${tone}"]`)).toBeInTheDocument();
  });

  it.each([
    [ImpactPage, "impact"],
    [AboutPage, "about"],
    [FaqPage, "faq"],
    [ContactPage, "contact"],
  ] as const)("identifies the Human Signal %s route", (Page, route) => {
    const { container } = render(<Page />);
    expect(container.querySelector(`main[data-route="${route}"]`)).toBeInTheDocument();
  });

  it("makes curriculum development status explicit", () => {
    render(<CurriculumPage />);
    expect(screen.getByRole("heading", { name: "Curriculum development" })).toBeVisible();
    expect(screen.getAllByText("In development").length).toBeGreaterThanOrEqual(1);
  });

  it("uses an accessible accordion for frequently asked questions", () => {
    render(<FaqPage />);
    const trigger = screen.getByRole("button", { name: "Who is the curriculum for?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/initial framework serves grades 4–12/i)).toBeVisible();
  });

  it("keeps contact pathways mailto-based", () => {
    render(<ContactPage />);
    expect(screen.getByRole("link", { name: "Email about a school pilot" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:zahy@sas\.upenn\.edu\?subject=/),
    );
    expect(screen.getByRole("link", { name: "Email about partnership" })).toHaveAttribute(
      "href",
      "mailto:zahy@sas.upenn.edu?subject=Funding%20or%20partnership%20inquiry",
    );
    expect(screen.getByRole("link", { name: "Email about collaborating" })).toHaveAttribute(
      "href",
      "mailto:zahy@sas.upenn.edu?subject=Collaboration%20inquiry",
    );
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

  it("exposes the Impact target label while preserving the visual mark", () => {
    const { container } = render(<ImpactPage />);
    const label = screen.getByText("500 students / First-year target");
    const mark = container.querySelector(".page-intro__mark");
    const orbit = container.querySelector(".page-intro__orbit");

    expect(label).toBeVisible();
    expect(label).not.toHaveAttribute("aria-hidden", "true");
    expect(label.parentElement).not.toHaveAttribute("aria-hidden", "true");
    expect(mark).toHaveTextContent("500");
    expect(mark).toHaveAttribute("aria-hidden", "true");
    expect(orbit).toHaveAttribute("aria-hidden", "true");
  });
});
