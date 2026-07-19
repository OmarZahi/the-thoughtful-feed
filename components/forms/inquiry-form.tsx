"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { gradeBandOptions, inquiryDefinitions } from "@/lib/inquiries/config";
import type { InquiryField, InquiryFieldErrors, InquiryKind } from "@/lib/inquiries/types";

type Values = {
  name: string;
  role: string;
  email: string;
  organization: string;
  location: string;
  interest: string;
  message: string;
  website: string;
  gradeBands: string[];
  consent: boolean;
};

type FormState =
  | { status: "idle" | "pending"; fieldErrors: InquiryFieldErrors; formError: string }
  | { status: "success"; message: string };

type ApiResult = {
  message?: string;
  formError?: string;
  fieldErrors: InquiryFieldErrors;
};

const initialValues: Values = {
  name: "",
  role: "",
  email: "",
  organization: "",
  location: "",
  interest: "",
  message: "",
  website: "",
  gradeBands: [],
  consent: false,
};

const focusOrder: InquiryField[] = [
  "name",
  "role",
  "email",
  "organization",
  "location",
  "gradeBands",
  "interest",
  "message",
  "consent",
];

const inquiryFields = new Set<InquiryField>([
  "kind",
  "name",
  "role",
  "email",
  "organization",
  "location",
  "gradeBands",
  "interest",
  "message",
  "consent",
  "startedAt",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}

function normalizeFieldErrors(value: unknown): InquiryFieldErrors {
  if (!isPlainObject(value)) return {};

  const entries = Object.entries(value);
  if (entries.some(([field, error]) => !inquiryFields.has(field as InquiryField) || typeof error !== "string")) {
    return {};
  }

  return Object.fromEntries(entries) as InquiryFieldErrors;
}

function normalizeApiResult(value: unknown): ApiResult {
  if (!isPlainObject(value)) return { fieldErrors: {} };

  return {
    message: typeof value.message === "string" ? value.message : undefined,
    formError: typeof value.formError === "string" ? value.formError : undefined,
    fieldErrors: normalizeFieldErrors(value.fieldErrors),
  };
}

function ProfessionalInquiryBoundary() {
  return (
    <div className="inquiry-privacy">
      <strong>Professional inquiries only.</strong>
      <p>Do not submit student names, responses, profiles, account details, or social-media information.</p>
    </div>
  );
}

export function InquiryForm({ kind }: { kind: InquiryKind }) {
  const definition = inquiryDefinitions[kind];
  const prefix = `${kind}-inquiry`;
  const [values, setValues] = useState<Values>(initialValues);
  const [startedAt] = useState(() => Date.now());
  const [state, setState] = useState<FormState>({
    status: "idle",
    fieldErrors: {},
    formError: "",
  });
  const successRef = useRef<HTMLDivElement>(null);
  const errors = state.status === "success" ? {} : state.fieldErrors;
  const summaryErrors = Object.entries(errors) as [InquiryField, string][];

  const update = <Key extends keyof Values>(key: Key, value: Values[Key]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const id = (field: InquiryField) => `${prefix}-${field}`;
  const summaryTargetId = (field: InquiryField) =>
    field === "gradeBands" ? `${id(field)}-0` : id(field);
  const helpId = (field: InquiryField) => `${id(field)}-help`;
  const errorId = (field: InquiryField) => `${id(field)}-error`;
  const describedBy = (field: InquiryField) => {
    const ids = [field === "gradeBands" ? helpId(field) : undefined, errors[field] ? errorId(field) : undefined]
      .filter(Boolean)
      .join(" ");

    return ids || undefined;
  };

  function focusFirstError(fieldErrors: InquiryFieldErrors) {
    const field = focusOrder.find((candidate) => fieldErrors[candidate]);
    if (!field) return;

    requestAnimationFrame(() => {
      if (field === "gradeBands" || field === "consent") {
        document.querySelector<HTMLElement>(`[data-inquiry-field="${field}"]`)?.focus();
        return;
      }

      document.getElementById(id(field))?.focus();
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "pending", fieldErrors: {}, formError: "" });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, ...values, startedAt }),
      });
      const result = normalizeApiResult(await response.json().catch(() => undefined));

      if (response.ok && typeof result.message === "string") {
        setState({ status: "success", message: result.message });
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }

      const fieldErrors = result.fieldErrors ?? {};
      const formError =
        Object.keys(fieldErrors).length > 0
          ? ""
          : typeof result.formError === "string"
          ? result.formError
          : "We could not submit this inquiry. Your answers are still here; please try again.";
      setState({ status: "idle", fieldErrors, formError });
      focusFirstError(fieldErrors);
    } catch {
      setState({
        status: "idle",
        fieldErrors: {},
        formError:
          "We could not reach the inquiry service. Your answers are still here; please try again.",
      });
    }
  }

  if (state.status === "success") {
    return (
      <div className="inquiry-success" ref={successRef} role="status" tabIndex={-1}>
        <p className="index-label">Inquiry received</p>
        <h3>Thank you for introducing yourself.</h3>
        <p>{state.message}</p>
        <ProfessionalInquiryBoundary />
      </div>
    );
  }

  return (
    <form aria-label={definition.accessibleName} className="inquiry-form" onSubmit={submit}>
      {state.formError || summaryErrors.length ? (
        <div className="inquiry-summary" role="alert">
          <strong>Check this inquiry</strong>
          {state.formError ? <p>{state.formError}</p> : null}
          {summaryErrors.length ? (
            <ul>
              {summaryErrors.map(([field, error]) => (
                <li key={field}>
                  {focusOrder.includes(field) ? <a href={`#${summaryTargetId(field)}`}>{error}</a> : error}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("name")}>
            Full name
          </label>
          <Input
            id={id("name")}
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
          />
          {errors.name ? (
            <p className="inquiry-error" id={errorId("name")}>
              {errors.name}
            </p>
          ) : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("role")}>
            Professional role
          </label>
          <Input
            id={id("role")}
            required
            minLength={2}
            maxLength={120}
            autoComplete="organization-title"
            value={values.role}
            onChange={(event) => update("role", event.target.value)}
            aria-invalid={Boolean(errors.role)}
            aria-describedby={describedBy("role")}
          />
          {errors.role ? (
            <p className="inquiry-error" id={errorId("role")}>
              {errors.role}
            </p>
          ) : null}
        </div>
      </div>
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("email")}>
            Work email
          </label>
          <Input
            id={id("email")}
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email")}
          />
          {errors.email ? (
            <p className="inquiry-error" id={errorId("email")}>
              {errors.email}
            </p>
          ) : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("organization")}>
            {definition.organizationLabel}
          </label>
          <Input
            id={id("organization")}
            required={definition.organizationRequired}
            minLength={definition.organizationRequired ? 2 : undefined}
            maxLength={180}
            autoComplete="organization"
            value={values.organization}
            onChange={(event) => update("organization", event.target.value)}
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={describedBy("organization")}
          />
          {errors.organization ? (
            <p className="inquiry-error" id={errorId("organization")}>
              {errors.organization}
            </p>
          ) : null}
        </div>
      </div>
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("location")}>
            Location <span aria-hidden="true">· optional</span>
          </label>
          <Input
            id={id("location")}
            maxLength={180}
            autoComplete="address-level2"
            value={values.location}
            onChange={(event) => update("location", event.target.value)}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={describedBy("location")}
          />
          {errors.location ? (
            <p className="inquiry-error" id={errorId("location")}>
              {errors.location}
            </p>
          ) : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("interest")}>
            {definition.interestLabel}
          </label>
          <Select required value={values.interest} onValueChange={(value) => update("interest", value ?? "")}>
            <SelectTrigger
              id={id("interest")}
              aria-invalid={Boolean(errors.interest)}
              aria-describedby={describedBy("interest")}
            >
              <SelectValue placeholder="Choose one" />
            </SelectTrigger>
            <SelectContent>
              {definition.interests.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.interest ? (
            <p className="inquiry-error" id={errorId("interest")}>
              {errors.interest}
            </p>
          ) : null}
        </div>
      </div>
      {kind === "school" ? (
        <fieldset
          className="inquiry-field inquiry-field--wide inquiry-options"
          aria-describedby={describedBy("gradeBands")}
        >
          <legend className="inquiry-label">Relevant grade bands</legend>
          <p className="inquiry-help" id={helpId("gradeBands")}>
            Required — choose at least one.
          </p>
          {gradeBandOptions.map(([value, label], index) => {
            const checkboxId = `${id("gradeBands")}-${index}`;

            return (
              <label className="inquiry-option" key={value}>
                <Checkbox
                  id={checkboxId}
                  nativeButton
                  render={<button type="button" />}
                  data-inquiry-field="gradeBands"
                  aria-labelledby={`${checkboxId}-label`}
                  aria-invalid={Boolean(errors.gradeBands)}
                  aria-describedby={describedBy("gradeBands")}
                  checked={values.gradeBands.includes(value)}
                  onCheckedChange={(checked) =>
                    update(
                      "gradeBands",
                      checked
                        ? [...values.gradeBands, value]
                        : values.gradeBands.filter((item) => item !== value),
                    )
                  }
                />
                <span id={`${checkboxId}-label`}>{label}</span>
              </label>
            );
          })}
          {errors.gradeBands ? (
            <p className="inquiry-error" id={errorId("gradeBands")}>
              {errors.gradeBands}
            </p>
          ) : null}
        </fieldset>
      ) : null}
      <div className="inquiry-field inquiry-field--wide">
        <label className="inquiry-label" htmlFor={id("message")}>
          What would a useful next conversation cover? <span aria-hidden="true">· optional</span>
        </label>
        <Textarea
          id={id("message")}
          maxLength={2_000}
          rows={6}
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message")}
        />
        <span className="inquiry-count">{values.message.length} / 2,000</span>
        {errors.message ? (
          <p className="inquiry-error" id={errorId("message")}>
            {errors.message}
          </p>
        ) : null}
      </div>
      <ProfessionalInquiryBoundary />
      <div className="inquiry-honeypot" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Website</label>
        <Input
          id={`${prefix}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </div>
      <div className="inquiry-actions">
        <label className="inquiry-option">
          <Checkbox
            id={id("consent")}
            nativeButton
            render={<button type="button" />}
            required
            data-inquiry-field="consent"
            aria-labelledby={`${id("consent")}-label`}
            checked={values.consent}
            onCheckedChange={(checked) => update("consent", checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={describedBy("consent")}
          />
          <span id={`${id("consent")}-label`}>You may use these details to respond to this inquiry.</span>
        </label>
        {errors.consent ? (
          <p className="inquiry-error" id={errorId("consent")}>
            {errors.consent}
          </p>
        ) : null}
        <Button aria-busy={state.status === "pending"} disabled={state.status === "pending"} size="lg" type="submit">
          {state.status === "pending" ? "Sending inquiry" : definition.submitLabel}
        </Button>
      </div>
      <span aria-live="polite" className="sr-only">
        {state.status === "pending" ? "Sending inquiry" : ""}
      </span>
    </form>
  );
}
