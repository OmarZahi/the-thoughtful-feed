import type { SpatialScene, SpatialSceneKey } from "@/content/types";
import { homeContent } from "@/content/home";

const pilotSchoolTarget = homeContent.targets.find((target) => target.label === "pilot schools")!;
const schoolNodePlacements = [
  { tone: "yellow", x: 22, y: 22 },
  { tone: "coral", x: 78, y: 28 },
  { tone: "mint", x: 82, y: 70 },
  { tone: "violet", x: 50, y: 82 },
  { tone: "yellow", x: 18, y: 64 },
] as const;

export const spatialScenes = {
  attention: {
    key: "attention",
    label: "Attention field",
    centerMark: "I",
    nodes: [
      { id: "notice", index: "01", label: "Notice", tone: "yellow", x: 22, y: 28 },
      { id: "question", index: "02", label: "Question", tone: "coral", x: 76, y: 38 },
      { id: "choose", index: "03", label: "Choose", tone: "mint", x: 48, y: 78 },
    ],
  },
  curriculum: {
    key: "curriculum",
    label: "Curriculum field",
    centerMark: "II",
    nodes: [
      { id: "habits", index: "01", label: "Habits", tone: "yellow", x: 19, y: 31 },
      { id: "judgment", index: "02", label: "Judgment", tone: "coral", x: 76, y: 23 },
      { id: "safety", index: "03", label: "Safety", tone: "mint", x: 80, y: 70 },
      { id: "literacy", index: "04", label: "Literacy", tone: "violet", x: 28, y: 77 },
    ],
  },
  schools: {
    key: "schools",
    label: "Schools field",
    centerMark: "III",
    nodes: Array.from({ length: pilotSchoolTarget.value }, (_, index) => ({
      id: `school-${index + 1}`,
      index: String(index + 1).padStart(2, "0"),
      label: `School ${index + 1}`,
      statusKind: "target" as const,
      ...schoolNodePlacements[index],
    })),
  },
  partners: {
    key: "partners",
    label: "Partners field",
    centerMark: "IV",
    nodes: [
      { id: "funding", index: "01", label: "Funding", tone: "yellow", x: 19, y: 36 },
      { id: "research", index: "02", label: "Research", tone: "violet", x: 70, y: 20 },
      { id: "implementation", index: "03", label: "Implementation", tone: "coral", x: 80, y: 68 },
      { id: "strategy", index: "04", label: "Strategy", tone: "mint", x: 30, y: 80 },
    ],
  },
  impact: {
    key: "impact",
    label: "Impact field",
    centerMark: "V",
    nodes: [
      { id: "targets", index: "01", label: "Targets", tone: "yellow", x: 22, y: 24 },
      { id: "outcomes", index: "02", label: "Outcomes", tone: "coral", x: 78, y: 31 },
      { id: "evaluation", index: "03", label: "Evaluation", tone: "mint", x: 72, y: 76 },
      { id: "evidence", index: "04", label: "Evidence", tone: "violet", x: 24, y: 72 },
    ],
  },
  about: {
    key: "about",
    label: "About field",
    centerMark: "VI",
    nodes: [
      { id: "origin", index: "01", label: "Origin", tone: "yellow", x: 24, y: 29 },
      { id: "principles", index: "02", label: "Principles", tone: "coral", x: 78, y: 42 },
      { id: "people", index: "03", label: "People", tone: "mint", x: 46, y: 79 },
    ],
  },
  faq: {
    key: "faq",
    label: "FAQ field",
    centerMark: "VII",
    nodes: [
      { id: "program", index: "01", label: "Program", tone: "yellow", x: 22, y: 25 },
      { id: "privacy", index: "02", label: "Privacy", tone: "violet", x: 79, y: 40 },
      { id: "participation", index: "03", label: "Participation", tone: "mint", x: 49, y: 80 },
    ],
  },
  contact: {
    key: "contact",
    label: "Contact field",
    centerMark: "VIII",
    nodes: [
      { id: "schools", index: "01", label: "Schools", tone: "yellow", x: 21, y: 29 },
      { id: "partners", index: "02", label: "Partners", tone: "coral", x: 77, y: 41 },
      { id: "collaborators", index: "03", label: "Collaborators", tone: "mint", x: 48, y: 78 },
    ],
  },
} satisfies Record<SpatialSceneKey, SpatialScene>;
