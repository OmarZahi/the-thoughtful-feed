import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OrbitField } from "../components/spatial/orbit-field";
import { SpatialBand } from "../components/spatial/spatial-band";
import { spatialScenes } from "../content/spatial-scenes";
import { homeContent } from "../content/home";

describe("spatial scenes", () => {
  it("exposes every spatial scene in the approved order", () => {
    expect(Object.keys(spatialScenes)).toEqual([
      "attention",
      "curriculum",
      "schools",
      "partners",
      "impact",
      "about",
      "faq",
      "contact",
    ]);
  });

  it("renders the attention scene as a semantic orbit with ordered nodes", () => {
    const { container } = render(<OrbitField scene={spatialScenes.attention} />);

    expect(screen.getByRole("figure", { name: /attention field/i })).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: /attention field/i })).toHaveClass("spatial-field");
    expect(screen.getAllByRole("listitem").map((node) => node.textContent)).toEqual([
      expect.stringContaining("Notice"),
      expect.stringContaining("Question"),
      expect.stringContaining("Choose"),
    ]);
    expect(container.querySelector("[aria-hidden='true'].orbit-field__rings")).toBeInTheDocument();
    expect(container.querySelector("[style*='--node-x']")).toBeInTheDocument();
  });

  it("renders the canonical first-year pilot-school target as five ordered target nodes", () => {
    const pilotSchoolTarget = homeContent.targets.find((target) => target.label === "pilot schools");

    expect(pilotSchoolTarget).toBeDefined();
    expect(spatialScenes.schools.nodes).toHaveLength(pilotSchoolTarget!.value);
    expect(spatialScenes.schools.nodes.map((node) => node.label)).toEqual([
      "School 1",
      "School 2",
      "School 3",
      "School 4",
      "School 5",
    ]);
    expect(spatialScenes.schools.nodes.every((node) => node.statusKind === "target")).toBe(true);

    render(<OrbitField scene={spatialScenes.schools} />);
    const figure = screen.getByRole("figure", { name: "Schools field" });
    const nodes = within(figure).getAllByRole("listitem");
    expect(nodes.map((node) => node.querySelector(".signal-node__label")?.textContent)).toEqual([
      "School 1",
      "School 2",
      "School 3",
      "School 4",
      "School 5",
    ]);
    expect(nodes.every((node) => node.dataset.statusKind === "target")).toBe(true);
    expect(within(figure).getAllByText("First-year target")).toHaveLength(pilotSchoolTarget!.value);
  });

  it("renders a spatial band as a labelled section rather than a card", () => {
    const { container } = render(
      <SpatialBand id="attention" index="01 / Attention" title="Pay attention.">
        <p>Begin with what is already happening.</p>
      </SpatialBand>,
    );

    expect(screen.getByRole("region", { name: "Pay attention." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Pay attention." })).toBeInTheDocument();
    expect(container.querySelector("article")).not.toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(container.querySelector('[role="card"]')).not.toBeInTheDocument();
  });
});
