import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../app/page";

describe("Attention Field hero", () => {
  it("states the program plainly and gives schools and partners equal entry", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Your attention has a shape.",
      }),
    ).toBeVisible();
    expect(screen.getByRole("figure", { name: "Attention field" })).toHaveAttribute(
      "data-spatial-scene",
      "attention",
    );
    expect(document.querySelectorAll("[data-signal-step]")).toHaveLength(3);
    expect(screen.getByRole("table", { name: "Four shared capabilities" })).toBeVisible();
    expect(document.querySelectorAll("[data-capability-row]")).toHaveLength(4);
    expect(document.querySelectorAll("[data-pause-step]")).toHaveLength(3);
    const pause = within(screen.getByRole("list", { name: "The three-step pause protocol" }));
    expect(pause.getByText("What am I feeling?")).toBeVisible();
    expect(pause.getByText("What is influencing me?")).toBeVisible();
    expect(pause.getByText("What do I want to do next?")).toBeVisible();
    expect(screen.getByText(/practical classroom lessons and workshops/i)).toBeVisible();
    const pathways = within(document.querySelector(".spatial-hero") as HTMLElement);
    const schoolsLink = pathways.getByRole("link", { name: "For schools" });
    const partnersLink = pathways.getByRole("link", { name: "For partners" });

    expect(schoolsLink).toHaveAttribute("href", "/schools#inquiry");
    expect(partnersLink).toHaveAttribute("href", "/partners#inquiry");
    expect(schoolsLink.className).toBe(partnersLink.className);
    expect(document.querySelector("canvas")).not.toBeInTheDocument();
    expect(document.querySelector(".neural-experience")).not.toBeInTheDocument();
  });

  it("connects notice, question, and choose as one semantic pathway", () => {
    render(<HomePage />);
    const pathway = within(screen.getByRole("list", { name: "Attention pathway" }));

    expect(
      screen.queryByRole("navigation", { name: "How the pause works" }),
    ).not.toBeInTheDocument();
    expect(pathway.getAllByRole("listitem")).toHaveLength(3);
    expect(pathway.getByText("Notice")).toBeVisible();
    expect(pathway.getByText("Question")).toBeVisible();
    expect(pathway.getByText("Choose")).toBeVisible();
  });
});
