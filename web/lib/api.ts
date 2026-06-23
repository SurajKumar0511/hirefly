import type { TailorResult } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Thin client for the FastAPI backend. Endpoints degrade gracefully so the
 * frontend stays demoable before the backend is deployed.
 */
export async function tailorResume(
  jobDescription: string,
  username = "ada"
): Promise<TailorResult> {
  try {
    const res = await fetch(`${API_URL}/api/resume/tailor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_description: jobDescription, username }),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return (await res.json()) as TailorResult;
  } catch {
    // Local fallback: keyword overlap so the demo works with no backend.
    return localTailor(jobDescription);
  }
}

function localTailor(jd: string): TailorResult {
  const skills = [
    "typescript",
    "react",
    "next.js",
    "python",
    "fastapi",
    "postgresql",
    "aws",
    "llm",
    "three.js",
  ];
  const text = jd.toLowerCase();
  const matched = skills.filter((s) => text.includes(s));
  const missing = skills.filter((s) => !text.includes(s)).slice(0, 4);
  const score = Math.min(96, 45 + matched.length * 7);
  return {
    matchScore: score,
    matchedKeywords: matched,
    missingKeywords: missing,
    summary:
      "Demo mode (no backend connected): showing a keyword-overlap estimate. Connect the FastAPI backend to get real LLM-tailored output.",
    bullets: [
      "Led cross-functional delivery of revenue-driving product features.",
      "Built and scaled full-stack systems with measurable performance wins.",
      "Shipped LLM-powered features end to end, from prototype to production.",
    ],
  };
}
