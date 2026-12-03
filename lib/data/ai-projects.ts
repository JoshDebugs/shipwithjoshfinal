// Lab: side projects on the home page, strongest first. Card numbers follow this order.
//
// Every card opens its project page, /lab/[id], whose long-form content lives in
// lib/data/lab-details.ts. Status needs proof: "shipped" means a live link in `href`,
// "open-source" means the repo link (shown on the project page).
// `image` is the 16:10 cover (2400×1500) in public/assets/lab/, drawn by `npm run covers`.

export type LabStatus = "shipped" | "wip" | "archived" | "open-source";

export const labStatusLabel: Record<LabStatus, string> = {
  shipped: "shipped",
  wip: "wip",
  archived: "archived",
  "open-source": "open source",
};

export type LabProject = {
  id: string;
  name: string;
  /** One short line, shown in bold on the card. Keep it under ~28 characters so it stays on one line. */
  tagline: string;
  stack: string[];
  status: LabStatus;
  image?: string;
  href?: string;
};

const repo = (name: string) => `https://github.com/JoshDebugs/${name}`;

export const labProjects: LabProject[] = [
  {
    id: "startup-brain",
    name: "Startup Brain",
    tagline: "Finds SaaS seats nobody uses",
    stack: ["Python", "LangGraph", "Chroma", "FastAPI"],
    status: "open-source",
    image: "/assets/lab/startup-brain-cover.webp",
    href: repo("startup-brain"),
  },
  {
    id: "voice-copilot",
    name: "Voice Copilot",
    tagline: "Tells you what to say next",
    stack: ["Kotlin", "Jetpack Compose", "Deepgram", "Gemini"],
    status: "open-source",
    image: "/assets/lab/voice-copilot-cover.webp",
    href: repo("voice-copilot"),
  },
  {
    id: "crashlab",
    name: "CrashLab",
    tagline: "Do crash games play fair?",
    stack: ["Python", "FastAPI", "PostgreSQL", "Next.js"],
    status: "open-source",
    image: "/assets/lab/crashlab-cover.webp",
    href: repo("crashlab"),
  },
  {
    id: "northstar",
    name: "NorthStar",
    tagline: "Your whole life, one brain",
    stack: ["Next.js", "Claude", "Zod"],
    status: "open-source",
    image: "/assets/lab/northstar-cover.webp",
    href: repo("northstar"),
  },
  {
    id: "trueframe",
    name: "Trueframe",
    tagline: "AI headshots that look like you",
    stack: ["Next.js", "Replicate", "Stripe", "Prisma"],
    status: "open-source",
    image: "/assets/lab/trueframe-cover.webp",
    href: repo("trueframe"),
  },
  {
    id: "memo",
    name: "Memo",
    tagline: "Your day, told as a story",
    stack: ["Swift", "SwiftUI", "Firebase", "OpenRouter"],
    status: "open-source",
    image: "/assets/lab/memo-cover.webp",
    href: repo("memo"),
  },
  {
    id: "algoforge",
    name: "AlgoForge",
    tagline: "LeetCode 1600 in 30 days",
    stack: ["Next.js", "Monaco", "React Flow", "Zustand"],
    status: "open-source",
    image: "/assets/lab/algoforge-cover.webp",
    href: repo("algoforge"),
  },
  {
    id: "after-hours",
    name: "After Hours",
    tagline: "Parties and meetups, one feed",
    stack: ["Python", "FastAPI", "Claude", "SQLite"],
    status: "open-source",
    image: "/assets/lab/after-hours-cover.webp",
    href: repo("after-hours"),
  },
];
