import type { MasterProfile } from "./types";

/**
 * Demo profiles so the portfolio + dashboard render without a backend
 * during early development. Once auth + DB land, these come from the API.
 */
export const sampleProfiles: Record<string, MasterProfile> = {
  ada: {
    username: "ada",
    name: "Ada Okafor",
    headline: "Senior Product Engineer · React, Python, ML",
    location: "Lisbon, Portugal",
    accent: "#6d7bff",
    about:
      "Product-minded engineer who ships fast and sweats the details. I've spent the last 7 years turning fuzzy ideas into measurable revenue — from 0→1 launches to scaling platforms past a million users.",
    skills: [
      "TypeScript",
      "React / Next.js",
      "Python / FastAPI",
      "PostgreSQL",
      "LLM apps",
      "Three.js",
      "AWS",
      "Design systems",
    ],
    experiences: [
      {
        role: "Senior Product Engineer",
        company: "Northwind",
        start: "2022",
        end: "Present",
        highlights: [
          "Led a 4-person squad rebuilding the checkout flow, lifting conversion 18%.",
          "Shipped an LLM support assistant that deflected 40% of tickets.",
        ],
      },
      {
        role: "Full-stack Engineer",
        company: "Brightloom",
        start: "2019",
        end: "2022",
        highlights: [
          "Built the real-time analytics dashboard used by 12k businesses.",
          "Cut p95 API latency from 800ms to 120ms.",
        ],
      },
    ],
    education: [
      {
        school: "University of Lagos",
        degree: "BSc",
        field: "Computer Science",
        start: "2012",
        end: "2016",
      },
    ],
    projects: [
      {
        name: "Hirefly",
        description: "AI career platform — tailored resumes, portfolios, and job-hunting agents.",
        tags: ["Next.js", "FastAPI", "LLMs"],
      },
      {
        name: "Lumen",
        description: "Open-source WebGL data-viz toolkit, 4k+ stars.",
        tags: ["Three.js", "TypeScript"],
      },
    ],
    links: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "Email", url: "mailto:hello@example.com" },
    ],
  },
};

export function getProfile(username: string): MasterProfile | null {
  return sampleProfiles[username] ?? null;
}
