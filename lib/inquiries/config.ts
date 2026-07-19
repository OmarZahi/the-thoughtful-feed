import type { InquiryKind } from "./types";

export const gradeBandOptions = [
  ["grades-4-5", "Grades 4–5"],
  ["grades-6-8", "Grades 6–8"],
  ["grades-9-12", "Grades 9–12"],
] as const;

export const inquiryDefinitions = {
  school: {
    accessibleName: "School inquiry",
    organizationLabel: "School or district",
    organizationRequired: true,
    interestLabel: "Area of interest",
    submitLabel: "Send school inquiry",
    interests: [["pilot", "Founding-school pilot"], ["workshop", "Workshop"], ["curriculum", "Curriculum conversation"], ["conversation", "General conversation"]],
  },
  partner: {
    accessibleName: "Funder and partner inquiry",
    organizationLabel: "Organization",
    organizationRequired: true,
    interestLabel: "Support interest",
    submitLabel: "Send partnership inquiry",
    interests: [["funding", "Funding"], ["research", "Research and evaluation"], ["implementation", "Implementation connections"], ["strategic", "Strategic collaboration"], ["conversation", "General conversation"]],
  },
  collaborator: {
    accessibleName: "Collaborator inquiry",
    organizationLabel: "Organization, if applicable",
    organizationRequired: false,
    interestLabel: "Area of expertise",
    submitLabel: "Introduce yourself",
    interests: [["curriculum", "Curriculum design"], ["education", "Education"], ["research", "Research and evaluation"], ["safety", "Youth well-being and online safety"], ["facilitation", "Facilitation"], ["advising", "Advising"], ["other", "Another relevant specialty"]],
  },
} as const satisfies Record<InquiryKind, { accessibleName: string; organizationLabel: string; organizationRequired: boolean; interestLabel: string; submitLabel: string; interests: readonly (readonly [string, string])[] }>;
