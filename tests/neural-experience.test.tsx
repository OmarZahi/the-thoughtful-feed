import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NeuralExperience, useNeuralExperience } from "../components/home/neural-experience";

function Probe() {
  const neural = useNeuralExperience();
  return (
    <>
      <output>{`${neural.paused}:${neural.choice}`}</output>
      <button onClick={() => neural.setPaused(true)}>Regulate</button>
      <button onClick={() => neural.setChoice("thoughtful")}>Strengthen</button>
    </>
  );
}

describe("NeuralExperience", () => {
  it("shares pause and choice state across homepage sections", () => {
    render(<NeuralExperience><Probe /></NeuralExperience>);
    expect(screen.getByText("false:unset")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Regulate" }));
    fireEvent.click(screen.getByRole("button", { name: "Strengthen" }));
    expect(screen.getByText("true:thoughtful")).toBeVisible();
  });
});
