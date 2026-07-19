import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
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
  const routeScenes = [
    [HomePage, "attention", null],
    [CurriculumPage, "curriculum", "capability-constellation"],
    [SchoolsPage, "schools", "cohort-cluster"],
    [PartnersPage, "partners", "support-network"],
    [ImpactPage, "impact", "evidence-radar"],
    [AboutPage, "about", "origin-field"],
    [FaqPage, "faq", "signal-layers"],
    [ContactPage, "contact", "audience-portals"],
  ] as const;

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

  it.each(routeScenes)("maps %s to the %s scene and its approved chapter hook", (Page, scene, chapter) => {
    const { container } = render(<Page />);

    expect(container.querySelector(`[data-spatial-scene="${scene}"]`)).toBeInTheDocument();
    if (chapter) {
      expect(container.querySelector(`[data-spatial-chapter="${chapter}"]`)).toBeInTheDocument();
    }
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
  });

  it("uses an accessible accordion for frequently asked questions", () => {
    render(<FaqPage />);
    const trigger = screen.getByRole("button", { name: "Who is the curriculum for?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/initial framework serves grades 4–12/i)).toBeVisible();
  });

  it("places each tailored inquiry in its approved route", () => {
    const school = render(<SchoolsPage />);
    expect(screen.getByRole("form", { name: "School inquiry" })).toBeVisible();
    expect(document.querySelector("#inquiry")).toContainElement(screen.getByRole("form", { name: "School inquiry" }));
    school.unmount();

    const partner = render(<PartnersPage />);
    expect(screen.getByRole("form", { name: "Funder and partner inquiry" })).toBeVisible();
    partner.unmount();

    render(<ContactPage />);
    expect(screen.getByRole("form", { name: "Collaborator inquiry" })).toBeVisible();
    expect(screen.getByRole("link", { name: /school inquiry/i })).toHaveAttribute("href", "/schools#inquiry");
    expect(screen.getByRole("link", { name: /partnership inquiry/i })).toHaveAttribute("href", "/partners#inquiry");
  });

  it("removes mailto inquiry actions", () => {
    render(<ContactPage />);
    expect(document.querySelector('a[href^="mailto:"]')).not.toBeInTheDocument();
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
    expect(container.querySelector("#inquiry")).toContainElement(
      screen.getByRole("form", { name: "Funder and partner inquiry" }),
    );

    const source = readFileSync(resolve(process.cwd(), "app/partners/page.tsx"), "utf8");
    expect(source).toContain("<SpatialHero");
  });

  it("provides future-ready founder, team, research, and case-study modules", () => {
    render(<AboutPage />);
    expect(screen.getByRole("heading", { name: "Founder’s note" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Team and advisors" })).toBeVisible();
  });

  it("renders About as an origin field with principles and explicitly incomplete people", () => {
    const { container } = render(<AboutPage />);

    expect(container.querySelector('[data-spatial-chapter="origin-field"]')).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "About field" })).toBeVisible();
    expect(screen.getByText("Early-stage program")).toBeVisible();
    expect(screen.getByText(/The idea began close to home:/)).toBeVisible();
    for (const principle of [
      "Human before digital",
      "Practice before preaching",
      "Evidence before claims",
      "Grow with schools",
    ]) {
      expect(screen.getByText(principle)).toBeVisible();
    }
    for (const status of ["Founder profile", "Curriculum development team", "Advisors", "Student and educator voice"]) {
      expect(screen.getByRole("heading", { name: status })).toBeVisible();
    }
    expect(screen.getByText(/No team or advisor profiles are being claimed yet/)).toBeVisible();
  });

  it("renders FAQ as accessible signal layers without removing document content", () => {
    const { container } = render(<FaqPage />);

    expect(container.querySelector('[data-spatial-chapter="signal-layers"]')).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "FAQ field" })).toBeVisible();
    for (const category of ["Program", "Privacy and evidence", "Participation"]) {
      expect(screen.getByRole("heading", { level: 2, name: new RegExp(category) })).toBeVisible();
    }
    for (const question of [
      "Who is the curriculum for?",
      "Is the curriculum already in schools?",
      "What does blended delivery mean?",
      "Does the website collect student data?",
      "Are the first-year numbers verified impact?",
      "How can a school get involved?",
      "How can funders or partners help?",
      "Will there be educator and family resources?",
    ]) {
      expect(screen.getByRole("button", { name: question })).toHaveAttribute("aria-expanded", "false");
    }
    for (const [question, answer] of [
      ["Who is the curriculum for?", /initial framework serves grades 4–12/],
      ["Is the curriculum already in schools?", /Five schools and 500 students are first-year targets/],
      ["What does blended delivery mean?", /practice them in facilitated workshops/],
      ["Does the website collect student data?", /public site does not collect student responses/],
      ["Are the first-year numbers verified impact?", /Evidence will be labeled as such when it exists/],
      ["How can a school get involved?", /start a conversation about grade bands/],
      ["How can funders or partners help?", /Support may include funding, research/],
      [
        "Will there be educator and family resources?",
        "Yes. The site is prepared for future facilitation materials, family conversation guides, standards alignment, and reports as real content becomes available.",
      ],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name: question }));
      expect(screen.getByText(answer)).toBeVisible();
    }

    const source = readFileSync(resolve(process.cwd(), "app/faq/page.tsx"), "utf8");
    expect(source).not.toMatch(/^['\"]use client['\"]/);
    expect(source).toContain("<Accordion>");
  });

  it("renders three equal contact portals with inquiry destinations and preparation guidance", () => {
    const { container } = render(<ContactPage />);

    expect(container.querySelector('[data-spatial-chapter="audience-portals"]')).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "Contact field" })).toBeVisible();
    expect(container.querySelectorAll(".audience-portal")).toHaveLength(3);
    for (const portal of container.querySelectorAll(".audience-portal")) {
      expect(portal.tagName).toBe("SECTION");
    }
    expect(screen.getByRole("link", { name: "Open the school inquiry" })).toHaveAttribute("href", "/schools#inquiry");
    expect(screen.getByRole("link", { name: "Open the partnership inquiry" })).toHaveAttribute("href", "/partners#inquiry");
    expect(screen.getByRole("link", { name: "Introduce yourself" })).toHaveAttribute("href", "#collaborate");
    for (const item of [
      "Your role and organization",
      "The pathway that interests you",
      "What a useful next conversation would cover",
    ]) {
      expect(screen.getByText(item)).toBeVisible();
    }
    expect(
      screen.getByText(
        "Professional inquiries only. Do not submit student names, responses, profiles, account details, or social-media information.",
      ),
    ).toBeVisible();
  });

  it("removes every route dependency on the temporary compatibility hero", () => {
    const routeSources = readdirSync(resolve(process.cwd(), "app"), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name === "page.tsx")
      .map((entry) => readFileSync(resolve(entry.parentPath, entry.name), "utf8"));
    const legacyComponent = ["Page", "Hero"].join("");
    const legacyModule = ["components", "page-hero"].join("/");

    expect(routeSources.join("\n")).not.toContain(legacyComponent);
    expect(routeSources.join("\n")).not.toContain(legacyModule);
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
    expect(source).not.toMatch(/data-(?:progress|completed)|className=[^\n]*checkmark/i);
  });
});
