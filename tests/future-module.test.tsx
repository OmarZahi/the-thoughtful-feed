import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FutureModule } from "../components/future-module";

describe("future module", () => {
  it.each([
    ["in-development", "In development"],
    ["forming", "Forming"],
    ["coming-soon", "Coming soon"],
  ] as const)("derives the visible label from the %s status kind", (statusKind, label) => {
    const { container } = render(
      <FutureModule title="Future work" description="Details will follow." statusKind={statusKind} />,
    );

    expect(container.querySelector("article")).toHaveAttribute("data-status-kind", statusKind);
    expect(screen.getByText(label)).toBeVisible();
  });
});
