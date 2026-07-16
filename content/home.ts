import type { Capability, GradeBand } from "./types";

export const homeContent = {
  hero: {
    eyebrow: "Helping young people live well online",
    title: "Your attention is yours.",
    body: "A blended grades 4–12 curriculum of classroom lessons and human-led workshops for healthier habits, stronger judgment, online safety, and media literacy.",
  },
  pausePrompts: [
    "What am I feeling?",
    "What is influencing me?",
    "What do I want to do next?",
  ],
  lesson: {
    scenario:
      "A friend shares an embarrassing photo of another student and says, ‘Repost before they delete it.’ What do you do first?",
    choices: [
      {
        id: "amplify",
        label: "Repost it before it disappears",
        title: "Speed is part of the pressure.",
        feedback:
          "Urgency is a useful signal to slow down and check who could be harmed.",
      },
      {
        id: "pause",
        label: "Pause, check consent, and do not amplify it",
        title: "A pause protects everyone involved.",
        feedback:
          "You checked consent, reduced harm, and chose instead of reacting.",
      },
    ],
  },
  gradeBands: ["4–5", "6–8", "9–12"] as GradeBand[],
  capabilities: [
    {
      id: "habits",
      title: "Healthy digital habits",
      summary: "Notice patterns and build intentional routines.",
      examples: {
        "4–5": "Emotions, attention, and healthy routines",
        "6–8": "Boundaries, group chats, and peer pressure",
        "9–12": "Self-regulation and intentional technology use",
      },
    },
    {
      id: "judgment",
      title: "Digital judgment",
      summary: "Pause, assess context, and choose responsibly.",
      examples: {
        "4–5": "Online kindness and trusted adults",
        "6–8": "Identity, belonging, and online conflict",
        "9–12": "Digital reputation and online relationships",
      },
    },
    {
      id: "safety",
      title: "Online safety and well-being",
      summary: "Protect privacy, dignity, and personal well-being.",
      examples: {
        "4–5": "Privacy basics and asking for help",
        "6–8": "Boundaries and safer participation",
        "9–12": "Risk, consent, and healthy relationships",
      },
    },
    {
      id: "literacy",
      title: "Media and algorithmic literacy",
      summary: "Understand how information and influence travel.",
      examples: {
        "4–5": "Recognizing persuasive messages",
        "6–8": "Algorithms and misinformation",
        "9–12": "Persuasive design and civic media literacy",
      },
    },
  ] satisfies Capability[],
  targets: [
    { value: 5, label: "pilot schools", qualifier: "first-year target" },
    { value: 500, label: "students", qualifier: "first-year target" },
  ],
} as const;
