import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHero } from "../components/page-hero";

describe("PageHero neural accent", () => {
  it("renders a quiet decorative neural field", () => {
    const { container } = render(
      <PageHero eyebrow="Curriculum" title="A curriculum for life online." body="Body" />,
    );

    expect(container.querySelector("canvas.neural-field--accent")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
