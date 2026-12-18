import type { StaticImageData } from "next/image";
import tikmakerImage from "../../public/assets/img/tikmaker.png";
import cubefreestyleImage from "../../public/assets/img/cubefreestyle.webp";

export type WorkType = "AI Product" | "Product" | "Client Work";

export interface WorkLink {
  label: string;
  href: string;
}

export interface WorkCase {
  slug: string;
  type: WorkType;
  title: string;
  summary: string;
  /** Short engineering highlights shown on the featured card. */
  highlights?: string[];
  stack: string[];
  links?: WorkLink[];
  /** Optional preview image for grid cards. */
  image?: StaticImageData;
  imageAlt?: string;
  featured?: boolean;
}

/**
 * Add new works here. The home page renders featured entries first and the
 * rest in a grid, so new case studies only need a new object in this list.
 */
export const works: WorkCase[] = [
  {
    slug: "portfolio-ai-assistant",
    type: "AI Product",
    title: "Portfolio AI Assistant",
    summary:
      "A streaming AI assistant embedded in this portfolio. Built with Next.js, NestJS, PostgreSQL, and Gemini.",
    highlights: [
      "SSE streaming with a non-streaming fallback and client-side abort.",
      "Conversation and message persistence with idempotent request IDs.",
      "Per-conversation concurrency guard, AI throttle, typed error codes.",
      "Input validation, bounded history, and explicit upstream error handling.",
    ],
    stack: [
      "Next.js",
      "NestJS",
      "Fastify",
      "PostgreSQL",
      "TypeORM",
      "Gemini",
    ],
    links: [{ label: "Try it live", href: "/chat" }],
    featured: true,
  },
  {
    slug: "tikmaker",
    type: "Product",
    title: "TikMaker.app",
    summary:
      "A content creation platform designed and shipped independently. Rebuilt on Next.js for indexing and speed, with multilingual support and deployment workflows.",
    stack: ["Next.js", "JavaScript", "React", "CSS3", "Git"],
    links: [
      { label: "Live", href: "https://tikmaker.app/" },
    ],
    image: tikmakerImage,
    imageAlt: "TikMaker.app preview",
  },
  {
    slug: "cubefreestyle",
    type: "Client Work",
    title: "Cubefreestyle",
    summary:
      "A client website for a football freestyle team. Custom CMS, Cloudflare R2 media storage, static generation, image caching, and multilingual content.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Docker", "Cloudflare"],
    links: [
      { label: "Live", href: "https://cubefreestyle.com.ua/" },
    ],
    image: cubefreestyleImage,
    imageAlt: "Cubefreestyle website preview",
  },
];

export const featuredWork = works.find((item) => item.featured);
export const gridWorks = works.filter((item) => !item.featured);
