import type { AudienceAction, NavigationItem } from "./types";

export const siteMeta = {
  name: "The Thoughtful Feed",
  tagline: "Helping young people live well online.",
  description:
    "A grades 4–12 curriculum helping young people build healthier digital habits, judgment, safety, and media literacy.",
} as const;

export const primaryNavigation: NavigationItem[] = [
  { label: "Curriculum", href: "/curriculum" },
  { label: "Schools", href: "/schools" },
  { label: "Partners", href: "/partners" },
  { label: "Impact", href: "/impact" },
  { label: "About", href: "/about" },
];

export const utilityNavigation: NavigationItem[] = [{ label: "FAQ", href: "/faq" }];

export const audienceActions: AudienceAction[] = [
  {
    audience: "school",
    label: "For schools",
    href: "/schools#inquiry",
    description: "Explore a pilot for your school or district.",
  },
  {
    audience: "partner",
    label: "For partners",
    href: "/partners#inquiry",
    description: "Help build and evaluate the founding cohort.",
  },
  {
    audience: "collaborator",
    label: "For collaborators",
    href: "/contact#collaborate",
    description: "Contribute curriculum, research, or implementation expertise.",
  },
];
