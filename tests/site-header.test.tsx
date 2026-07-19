import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "../components/site-header";

describe("site header", () => {
  it("uses the simplified navigation and a dialog-backed mobile menu", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("navigation", { name: "Primary" })).toBeVisible();
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/faq");
    expect(screen.getByRole("link", { name: "Start a conversation" })).toHaveAttribute(
      "href",
      "/contact",
    );
    expect(screen.getByRole("link", { name: "Start a conversation" })).toHaveClass("header-cta");
    expect(document.querySelector(".brand-mark")).toHaveTextContent("Ⅱ");
    expect(document.querySelector(".brand-orbit")).toBeVisible();
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });

  it("keeps the sheet menu and spatial chrome implementation contracts", () => {
    const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

    expect(read("components/site-header.tsx")).toContain("<Sheet>");
    expect(read("components/cta-banner.tsx")).not.toMatch(/Card/);
  });

  it("uses a 48px mobile navigation target", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveClass("size-12");
  });

  it("uses a 48px mobile sheet close target", async () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const dialog = await screen.findByRole("dialog", { name: "Site navigation" });

    expect(within(dialog).getByRole("button", { name: "Close" })).toHaveClass("size-12");
  });

  it("moves focus into the mobile sheet, dismisses it, and restores the trigger", async () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole("button", { name: "Open navigation" });

    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Site navigation" });

    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    expect(within(dialog).getByRole("button", { name: "Close" })).toBeVisible();

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("dismisses the mobile sheet when the current-route link is activated", async () => {
    window.history.replaceState({}, "", "/curriculum");
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const dialog = await screen.findByRole("dialog", { name: "Site navigation" });
    const curriculumLink = within(dialog).getByRole("link", { name: /Curriculum/ });
    curriculumLink.addEventListener("click", (event) => event.preventDefault());

    fireEvent.click(curriculumLink);

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    window.history.replaceState({}, "", "/");
  });

  it("puts the skip link first and targets the shared main landmark", () => {
    const { container } = render(<SiteHeader />);
    const skipLink = screen.getByRole("link", { name: "Skip to content" });

    expect(skipLink).toHaveAttribute("href", "#main-content");
    expect(container.querySelector("header")?.firstElementChild).toBe(skipLink);
  });

  it("moves focus to the shared main landmark when the skip link is activated", () => {
    render(
      <>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>Content</main>
      </>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Skip to content" }));

    expect(screen.getByRole("main")).toHaveFocus();
  });
});
