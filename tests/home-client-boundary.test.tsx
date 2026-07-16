import { describe, expect, it } from "vitest";
import HomePage from "../app/page";
import { NeuralHome } from "../components/home/neural-home";

describe("homepage client boundary", () => {
  it("hands the complete interactive journey to one client-owned tree", () => {
    const page = HomePage();
    const journey = page.props.children;

    expect(journey.type).toBe(NeuralHome);
  });
});
