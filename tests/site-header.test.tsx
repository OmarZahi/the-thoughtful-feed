import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });

  it("uses a 48px mobile navigation target", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveClass("size-12");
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

  it("puts the skip link first and targets the shared main landmark", () => {
    const { container } = render(<SiteHeader />);
    const skipLink = screen.getByRole("link", { name: "Skip to content" });

    expect(skipLink).toHaveAttribute("href", "#main-content");
    expect(container.querySelector("header")?.firstElementChild).toBe(skipLink);
  });
});
