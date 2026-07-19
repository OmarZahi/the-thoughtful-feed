import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "../components/forms/inquiry-form";

afterEach(() => vi.unstubAllGlobals());

async function fillPartner() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name"), "Jordan Lee");
  await user.type(screen.getByLabelText("Professional role"), "Program Officer");
  await user.type(screen.getByLabelText("Work email"), "jordan@example.org");
  await user.type(screen.getByLabelText("Organization"), "Example Foundation");
  await user.click(screen.getByRole("combobox", { name: "Support interest" }));
  await user.click(screen.getByRole("option", { name: "Funding" }));
  await user.click(screen.getByLabelText("You may use these details to respond to this inquiry."));
  return user;
}

describe("InquiryForm", () => {
  it("submits a partner payload and announces stored success", async () => {
    const fetchMock = vi.fn(async () => Response.json({ reference: "11111111-1111-4111-8111-111111111111", message: "Your inquiry is safely received. We’ll be in touch." }, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("safely received"));
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ kind: "partner", email: "jordan@example.org", interest: "funding", consent: true });
  });

  it("preserves values, associates server errors, and focuses the first invalid field", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { email: "Enter a valid work email address." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByLabelText("Work email")).toHaveFocus());
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
    expect(screen.getByText("Enter a valid work email address.")).toHaveAttribute("id", expect.stringContaining("email-error"));
  });

  it.each(["school", "partner", "collaborator"] as const)("shows the student-data boundary for %s", (kind) => {
    render(<InquiryForm kind={kind} />);
    expect(screen.getByText(/do not submit student names, responses, profiles, account details, or social-media information/i)).toBeVisible();
  });
});
