import { render, screen, waitFor, within } from "@testing-library/react";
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
  await user.click(screen.getByRole("checkbox", { name: "You may use these details to respond to this inquiry." }));
  return user;
}

async function fillSchool() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name"), "Jordan Lee");
  await user.type(screen.getByLabelText("Professional role"), "Program Officer");
  await user.type(screen.getByLabelText("Work email"), "jordan@example.org");
  await user.type(screen.getByLabelText("School or district"), "Example School");
  await user.click(screen.getByRole("combobox", { name: "Area of interest" }));
  await user.click(screen.getByRole("option", { name: "Founding-school pilot" }));
  await user.click(screen.getByRole("checkbox", { name: "You may use these details to respond to this inquiry." }));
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
    await waitFor(() => expect(screen.getByRole("status")).toHaveFocus());
    expect(screen.getByText(/do not submit student names, responses, profiles, account details, or social-media information/i)).toBeVisible();
    expect(document.body).not.toHaveTextContent("11111111-1111-4111-8111-111111111111");
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ kind: "partner", email: "jordan@example.org", interest: "funding", consent: true });
  });

  it("preserves values, associates server errors, and focuses the first invalid field", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { email: "Enter a valid work email address." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByLabelText("Work email")).toHaveFocus());
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
    const error = screen.getByText("Enter a valid work email address.", { selector: "p" });
    expect(error).toHaveAttribute("id", "partner-inquiry-email-error");
    expect(screen.getByLabelText("Work email")).toHaveAttribute("aria-describedby", error.id);
  });

  it("summarizes multiple server field errors as linked list items without a generic form error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { name: "Enter your full name.", email: "Enter a valid work email address." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));

    const alert = await screen.findByRole("alert");
    expect(screen.getByLabelText("Full name")).toHaveFocus();
    expect(alert).toHaveTextContent("Enter your full name.");
    expect(alert).toHaveTextContent("Enter a valid work email address.");
    expect(alert).not.toHaveTextContent("We could not submit this inquiry");
    expect(within(alert).getByRole("list")).toBeVisible();
    expect(within(alert).getByRole("link", { name: "Enter your full name." })).toHaveAttribute("href", "#partner-inquiry-name");
    expect(within(alert).getByRole("link", { name: "Enter a valid work email address." })).toHaveAttribute("href", "#partner-inquiry-email");
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
  });

  it("keeps a non-control startedAt server error visible without discarding values", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { startedAt: "Please take a moment and submit again." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Please take a moment and submit again.");
    const listItem = within(alert).getByRole("listitem");
    expect(within(listItem).queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
  });

  it("retains values and shows a generic alert for malformed server field errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { name: {} } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("could not submit this inquiry"));
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
  });

  it("retains values and startedAt when a failed inquiry is retried", async () => {
    const fetchMock = vi.fn(async () => Response.json({ formError: "Please try again." }, { status: 400 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Please try again."));
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [firstRequest, secondRequest] = fetchMock.mock.calls;
    const firstPayload = JSON.parse(String(firstRequest[1]?.body));
    const secondPayload = JSON.parse(String(secondRequest[1]?.body));
    expect(secondPayload).toMatchObject({ name: "Jordan Lee", email: "jordan@example.org" });
    expect(secondPayload.startedAt).toBe(firstPayload.startedAt);
  });

  it("retains values and announces a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("could not reach the inquiry service"));
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
  });

  it("announces and disables the pending submission state", async () => {
    let resolveResponse: (response: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    expect(screen.getByRole("button", { name: "Sending inquiry" })).toBeDisabled();
    expect(screen.getByText("Sending inquiry", { selector: "span[aria-live]" })).toHaveAttribute("aria-live", "polite");
    resolveResponse!(Response.json({ message: "Your inquiry is safely received." }, { status: 201 }));
    await waitFor(() => expect(screen.getByRole("status")).toBeVisible());
  });

  it("focuses the Base UI grade-band control for a grade-band error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { gradeBands: "Choose a grade band." } }, { status: 400 })));
    render(<InquiryForm kind="school" />);
    const user = await fillSchool();
    await user.click(screen.getByRole("button", { name: "Send school inquiry" }));
    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Grades 4–5" })).toHaveFocus());
  });

  it("keeps the required grade-band help associated before and after a server error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { gradeBands: "Choose a grade band." } }, { status: 400 })));
    render(<InquiryForm kind="school" />);

    const group = screen.getByRole("group", { name: "Relevant grade bands" });
    const help = screen.getByText("Required — choose at least one.");
    const checkbox = screen.getByRole("checkbox", { name: "Grades 4–5" });

    expect(help).toHaveClass("inquiry-help");
    expect(help).toHaveAttribute("id", "school-inquiry-gradeBands-help");
    expect(group).toHaveAttribute("aria-describedby", help.id);
    expect(checkbox).toHaveAttribute("aria-describedby", help.id);

    const user = await fillSchool();
    await user.click(screen.getByRole("button", { name: "Send school inquiry" }));

    const error = await screen.findByText("Choose a grade band.", { selector: "p" });
    expect(group).toHaveAttribute("aria-describedby", `${help.id} ${error.id}`);
    expect(checkbox).toHaveAttribute("aria-describedby", `${help.id} ${error.id}`);
  });

  it("links a grade-band summary error to the first focusable checkbox", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { gradeBands: "Choose at least one listed grade band." } }, { status: 400 })));
    render(<InquiryForm kind="school" />);
    const user = await fillSchool();
    await user.click(screen.getByRole("button", { name: "Send school inquiry" }));

    const link = await screen.findByRole("link", { name: "Choose at least one listed grade band." });
    const checkbox = screen.getByRole("checkbox", { name: "Grades 4–5" });
    expect(link).toHaveAttribute("href", "#school-inquiry-gradeBands-0");
    expect(document.getElementById("school-inquiry-gradeBands-0")).toBe(checkbox);
    expect(checkbox).toHaveAttribute("tabindex", "0");
  });

  it("links a consent summary error to the focusable checkbox without breaking click or keyboard toggling", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { consent: "Confirm that we may respond to your inquiry." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));

    const link = await screen.findByRole("link", { name: "Confirm that we may respond to your inquiry." });
    const checkbox = screen.getByRole("checkbox", { name: "You may use these details to respond to this inquiry." });
    expect(link).toHaveAttribute("href", "#partner-inquiry-consent");
    expect(document.querySelector("#partner-inquiry-consent")).toBe(checkbox);
    expect(checkbox).toHaveAttribute("tabindex", "0");
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    checkbox.focus();
    await user.keyboard("[Space]");
    expect(checkbox).toBeChecked();
  });

  it("shows grade-band controls only for school inquiries", () => {
    const { rerender } = render(<InquiryForm kind="school" />);
    expect(screen.getByRole("checkbox", { name: "Grades 4–5" })).toBeVisible();
    rerender(<InquiryForm kind="partner" />);
    expect(screen.queryByRole("checkbox", { name: "Grades 4–5" })).not.toBeInTheDocument();
  });

  it("makes grade-band and consent text clickable once through semantic labels", async () => {
    render(<InquiryForm kind="school" />);
    const user = userEvent.setup();
    const gradeBand = screen.getByRole("checkbox", { name: "Grades 4–5" });
    const consent = screen.getByRole("checkbox", { name: "You may use these details to respond to this inquiry." });

    expect(screen.getByText("Grades 4–5").closest("label")).not.toBeNull();
    expect(screen.getByText("You may use these details to respond to this inquiry.").closest("label")).not.toBeNull();
    await user.click(screen.getByText("Grades 4–5"));
    await user.click(screen.getByText("You may use these details to respond to this inquiry."));
    expect(gradeBand).toBeChecked();
    expect(consent).toBeChecked();
  });

  it("matches server minimum lengths on required name, role, and organization inputs", () => {
    const { rerender } = render(<InquiryForm kind="partner" />);
    expect(screen.getByLabelText("Full name")).toHaveAttribute("minlength", "2");
    expect(screen.getByLabelText("Professional role")).toHaveAttribute("minlength", "2");
    expect(screen.getByLabelText("Organization")).toHaveAttribute("minlength", "2");

    rerender(<InquiryForm kind="collaborator" />);
    expect(screen.getByLabelText("Organization, if applicable")).not.toHaveAttribute("minlength");
  });

  it("keeps the honeypot hidden and out of keyboard navigation", () => {
    render(<InquiryForm kind="partner" />);
    const honeypot = document.querySelector(".inquiry-honeypot");
    const input = honeypot?.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute("aria-hidden", "true");
    expect(input).toHaveAttribute("tabindex", "-1");
  });

  it.each(["school", "partner", "collaborator"] as const)("shows the student-data boundary for %s", (kind) => {
    render(<InquiryForm kind={kind} />);
    expect(screen.getByText(/do not submit student names, responses, profiles, account details, or social-media information/i)).toBeVisible();
  });
});
