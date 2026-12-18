export interface FocusItem {
  index: string;
  title: string;
  description: string;
  tags: string[];
}

export interface Principle {
  index: string;
  title: string;
  description: string;
}

export interface SkillGroup {
  label: string;
  skills: string[];
  secondary?: boolean;
}

export interface FoundationItem {
  kind: string;
  title: string;
  detail: string;
}

export const focusItems: FocusItem[] = [
  {
    index: "01",
    title: "AI applications & agents",
    description:
      "LLM-powered features, tool calling, conversation state, and context management. I use Gemini API, Vercel AI SDK, and Mastra.",
    tags: ["Gemini API", "Vercel AI SDK", "Mastra"],
  },
  {
    index: "02",
    title: "Evaluation & reliability",
    description:
      "Small evals, error analysis, streaming fallbacks, rate limits, and clear failure modes — instead of guessing from a few prompts.",
    tags: ["Evals", "Error analysis", "Guardrails"],
  },
  {
    index: "03",
    title: "Full-stack product engineering",
    description:
      "Next.js and React on the front, NestJS, Fastify, and PostgreSQL behind, with typed contracts and predictable APIs.",
    tags: ["Next.js", "NestJS", "PostgreSQL"],
  },
  {
    index: "04",
    title: "Delivery & infrastructure",
    description:
      "Docker, Cloudflare, deployment, caching, SEO, and performance — the parts that turn a demo into a product.",
    tags: ["Docker", "Cloudflare", "Performance"],
  },
];

export const principles: Principle[] = [
  {
    index: "01",
    title: "Task first, model second.",
    description:
      "Start with the problem and choose the simplest architecture that solves it. Add agents and tools only when the workflow actually needs them.",
  },
  {
    index: "02",
    title: "Context is part of the architecture.",
    description:
      "Prompts, memory, retrieval, and tool outputs all shape quality, latency, and cost. I treat them as system design.",
  },
  {
    index: "03",
    title: "Measure, then tune.",
    description:
      "I prefer small evals and failure analysis over endless prompt tweaking.",
  },
  {
    index: "04",
    title: "Own the whole path.",
    description:
      "UI, API, data, deployment, and error handling stay in one pair of hands.",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    label: "AI & Agents",
    skills: [
      "Gemini API",
      "Vercel AI SDK",
      "Mastra",
      "LLM applications",
      "AI agents",
      "Tool calling",
      "Context & memory",
      "Evaluation",
      "SSE streaming",
    ],
  },
  {
    label: "Backend",
    skills: [
      "Node.js",
      "NestJS",
      "Fastify",
      "REST APIs",
      "PostgreSQL",
      "TypeORM",
      "MongoDB",
    ],
  },
  {
    label: "Frontend",
    skills: [
      "Next.js",
      "React",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Nuxt.js",
    ],
  },
  {
    label: "Infrastructure & delivery",
    skills: ["Docker", "Cloudflare", "Vercel", "Git", "SEO", "Performance"],
  },
  {
    label: "Also",
    skills: ["HTML5", "CSS3", "Figma"],
    secondary: true,
  },
];

export const experiencePoints: string[] = [
  "Ship and maintain my own products and client websites end to end.",
  "Work directly with clients: scope, architecture, implementation, launch.",
  "Current focus: AI applications, agents, and reliable LLM-powered features.",
];

export const foundations: FoundationItem[] = [
  {
    kind: "Book",
    title: "AI Engineering: Building Applications with Foundation Models",
    detail: "Chip Huyen",
  },
  {
    kind: "Courses",
    title: "Anthropic courses",
    detail: "LLM applications & agents",
  },
  {
    kind: "Courses",
    title: "Genesis courses",
    detail: "Ukraine",
  },
  {
    kind: "Tools",
    title: "Vercel AI SDK · Mastra",
    detail: "In practice",
  },
];
