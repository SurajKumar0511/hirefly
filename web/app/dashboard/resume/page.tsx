"use client";

import { useState } from "react";
import { tailorResume } from "@/lib/api";
import type { TailorResult } from "@/lib/types";

export default function ResumeTailoring() {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TailorResult | null>(null);

  async function run() {
    if (!jd.trim()) return;
    setLoading(true);
    setResult(await tailorResume(jd));
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Resume Tailoring</h1>
      <p className="mt-1 text-muted">
        Paste a job description. Get a match score, keyword-gap analysis, and tailored
        bullets drawn from your master profile.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-muted">
            Job description
          </label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={14}
            placeholder="Paste the full job posting here…"
            className="w-full resize-none rounded-2xl border border-border bg-surface/60 p-4 text-sm outline-none transition-colors focus:border-accent"
          />
          <button
            onClick={run}
            disabled={loading || !jd.trim()}
            className="mt-3 w-full rounded-xl bg-accent py-3 font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-50 glow-accent"
          >
            {loading ? "Tailoring…" : "✦ Tailor my resume"}
          </button>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-muted">Result</label>
          {!result ? (
            <div className="grid h-[calc(100%-2rem)] min-h-72 place-items-center rounded-2xl border border-dashed border-border text-sm text-muted">
              Your tailored output appears here.
            </div>
          ) : (
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-accent/15 text-xl font-bold text-accent">
                  {result.matchScore}%
                </div>
                <div>
                  <p className="font-medium">Match score</p>
                  <p className="text-sm text-muted">{result.summary}</p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  Matched keywords
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.matchedKeywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-md bg-[var(--accent-2)]/15 px-2 py-0.5 text-xs text-[var(--accent-2)]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  Gaps to address
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.missingKeywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-md bg-[var(--accent-3)]/15 px-2 py-0.5 text-xs text-[var(--accent-3)]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  Suggested bullets
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                  {result.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-accent">▹</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
