import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import AboutPage from "../app/about/page";
import ContactPage from "../app/contact/page";
import CurriculumPage from "../app/curriculum/page";
import FaqPage from "../app/faq/page";
import ImpactPage from "../app/impact/page";
import PartnersPage from "../app/partners/page";
import SchoolsPage from "../app/schools/page";
import { SpatialHero } from "../components/spatial/spatial-hero";
import { spatialScenes } from "../content/spatial-scenes";
import HomePage from "../app/page";

describe("public routes", () => {
  it("renders a server-safe spatial hero with its complete signal and scene", () => {
    const { container } = render(
      <SpatialHero
        eyebrow="Curriculum"
        title="Practical learning for life online."
        body="Practice tools for life online."
        status="In development"
        scene={spatialScenes.curriculum}
        actions={[
          { label: "Explore the curriculum", href: "/curriculum" },
          { label: "Talk with us", href: "/contact", variant: "secondary" },
        ]}
      />,
    );

    expect(screen.getByText("Curriculum")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1, name: "Practical learning for life online." })).toBeVisible();
    expect(screen.getByText("Practice tools for life online.")).toBeVisible();
    expect(screen.getByText("In development")).toBeVisible();
    expect(screen.getByRole("link", { name: "Explore the curriculum" })).toHaveAttribute("href", "/curriculum");
    expect(screen.getByRole("link", { name: "Talk with us" })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("figure", { name: "Curriculum field" })).toBeVisible();
    expect(container.querySelector(".spatial-hero__copy")?.compareDocumentPosition(
      container.querySelector(".orbit-field")!,
    )).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("keeps SpatialHero server-rendered", () => {
    const source = readFileSync(resolve(process.cwd(), "components/spatial/spatial-hero.tsx"), "utf8");
    expect(source).not.toMatch(/^['\"]use client['\"]/);
  });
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
    [CurriculumPage, "curriculum"],
    [SchoolsPage, "schools"],
    [PartnersPage, "partners"],
    [ImpactPage, "impact"],
    [AboutPage, "about"],
    [FaqPage, "faq"],
    [ContactPage, "contact"],
  ] as const)("gives %s its mapped spatial scene field", (Page, scene) => {
    const { container } = render(<Page />);
    expect(container.querySelector(".spatial-hero")).toBeInTheDocument();
    expect(container.querySelector(`.orbit-field[data-spatial-scene="${scene}"]`)).toBeInTheDocument();
    expect(container.querySelector(".spatial-hero__status")).toHaveTextContent(/\S/);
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

  it("renders curriculum as a capability constellation without losing its grade bands", () => {
    const { container } = render(<CurriculumPage />);
    const chapter = container.querySelector('[data-spatial-chapter="capability-constellation"]');

    expect(chapter).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Curriculum field" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Skills students can carry beyond the classroom." })).toBeVisible();
    for (const band of [
      "Grades 4–5 · Foundations",
      "Grades 6–8 · Navigation",
      "Grades 9–12 · Agency",
    ]) {
      expect(screen.getByText(band)).toBeVisible();
    }

    const source = readFileSync(resolve(process.cwd(), "app/curriculum/page.tsx"), "utf8");
    expect(source).toContain("<SpatialHero");
    expect(source).not.toContain("<PageHero");
  });

  it("renders schools as a cohort cluster with an explicit target and every responsibility", () => {
    const { container } = render(<SchoolsPage />);
    const chapter = container.querySelector('[data-spatial-chapter="cohort-cluster"]');

    expect(chapter).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Schools field" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "What schools prepare." })).toBeVisible();
    expect(screen.getByText("First-year target · 5 pilot schools")).toBeVisible();
    for (const responsibility of [
      "Identify the participating grade bands and school point person.",
      "Coordinate educators, delivery conditions, and family communication.",
      "Make room for responsible reflection after lessons and workshops.",
    ]) {
      expect(screen.getByText(responsibility)).toBeVisible();
    }

    const source = readFileSync(resolve(process.cwd(), "app/schools/page.tsx"), "utf8");
    expect(source).toContain("<SpatialHero");
    expect(source).not.toContain("<PageHero");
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

  it("renders partners as a named support network with every collaboration and trust commitment", () => {
    const { container } = render(<PartnersPage />);
    const chapter = container.querySelector('[data-spatial-chapter="support-network"]');

    expect(chapter).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Partners field" })).toBeVisible();
    for (const supportType of ["Funding", "Research", "Implementation", "Strategic collaboration"]) {
      expect(screen.getByRole("heading", { name: supportType })).toBeVisible();
    }
    for (const commitment of ["Targets stay targets", "Evidence before claims", "Student privacy"]) {
      expect(screen.getByText(commitment)).toBeVisible();
    }
    expect(
      screen.getByText(
        "We will keep 5 pilot schools and 500 students labeled as first-year targets, not achieved impact.",
      ),
    ).toBeVisible();
    for (const stage of ["Build", "Deliver", "Learn", "Improve"]) {
      expect(screen.getByText(stage)).toBeVisible();
    }
    expect(container.querySelector("#inquiry")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start a partner conversation" })).toHaveAttribute(
      "href",
      "/contact#partner",
    );

    const source = readFileSync(resolve(process.cwd(), "app/partners/page.tsx"), "utf8");
    expect(source).toContain("<SpatialHero");
    expect(source).not.toContain("<PageHero");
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

  it("keeps the Impact target claim explicit in the spatial hero", () => {
    const { container } = render(<ImpactPage />);
    const status = screen.getByText("No impact claims yet");
    const field = container.querySelector(".orbit-field[data-spatial-scene=\"impact\"]");

    expect(status).toBeVisible();
    expect(field).toHaveAccessibleName("Impact field");
  });

  it("separates impact targets, outcomes, plans, and future evidence without presenting targets as results", () => {
    const { container } = render(<ImpactPage />);
    const chapter = container.querySelector('[data-spatial-chapter="evidence-radar"]');

    expect(chapter).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Impact field" })).toBeVisible();

    const regionNames = ["First-year targets", "Intended outcomes", "Evaluation plans", "Future evidence"];
    for (const name of regionNames) {
      expect(screen.getByRole("region", { name })).toBeVisible();
    }

    const targetRegion = screen.getByRole("region", { name: "First-year targets" });
    for (const target of ["5 pilot schools", "500 students"]) {
      const exactMatches = screen.getAllByText(target, { exact: true });
      expect(exactMatches).toHaveLength(1);
      expect(targetRegion).toContainElement(exactMatches[0]);
    }
    expect(screen.getByText("No impact claims yet")).toBeVisible();

    const source = readFileSync(resolve(process.cwd(), "app/impact/page.tsx"), "utf8");
    expect(source).toContain("<SpatialHero");
    expect(source).not.toContain("<PageHero");
    expect(source).not.toMatch(/data-(?:progress|completed)|className=[^\n]*checkmark/i);
  });
});
