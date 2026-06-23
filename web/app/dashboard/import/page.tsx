"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { importLinkedIn, parseResume, updateMyProfile } from "@/lib/api";
import type { ParsedProfile } from "@/lib/types";

export default function ImportPage() {
  const router = useRouter();
  const [busy, setBusy] = useState<"resume" | "linkedin" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParsedProfile | null>(null);
  const [applying, setApplying] = useState(false);
  const resumeRef = useRef<HTMLInputElement>(null);
  const liRef = useRef<HTMLInputElement>(null);

  async function handle(kind: "resume" | "linkedin", file?: File) {
    if (!file) return;
    setBusy(kind);
    setError(null);
    setResult(null);
    try {
      setResult(kind === "resume" ? await parseResume(file) : await importLinkedIn(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(null);
    }
  }

  async function apply() {
    if (!result) return;
    setApplying(true);
    try {
      await updateMyProfile(result.profile);
      router.push("/dashboard/profile");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Import your details</h1>
      <p className="mt-1 text-sm text-muted">
        Import once — it feeds your resumes, portfolio, and agents. We extract structure
        locally and use AI only for light cleanup, so it&apos;s fast and cheap.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {/* Resume */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold">Upload a resume</h2>
          <p className="mt-1 text-sm text-muted">PDF, DOCX, or TXT (max 5 MB).</p>
          <input
            ref={resumeRef}
            type="file"
            accept=".pdf,.docx,.txt"
            hidden
            onChange={(e) => handle("resume", e.target.files?.[0])}
          />
          <button
            onClick={() => resumeRef.current?.click()}
            disabled={busy !== null}
            className="mt-4 w-full rounded-xl bg-accent py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-50 glow-accent"
          >
            {busy === "resume" ? "Parsing…" : "Choose resume file"}
          </button>
        </div>

        {/* LinkedIn */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold">LinkedIn export</h2>
          <p className="mt-1 text-sm text-muted">
            Upload your LinkedIn data archive (.zip). Settings → Data Privacy → Get a copy of your data.
          </p>
          <input
            ref={liRef}
            type="file"
            accept=".zip"
            hidden
            onChange={(e) => handle("linkedin", e.target.files?.[0])}
          />
          <button
            onClick={() => liRef.current?.click()}
            disabled={busy !== null}
            className="mt-4 w-full rounded-xl border border-border py-2.5 text-sm font-medium transition-colors hover:bg-[var(--glass)] disabled:opacity-50"
          >
            {busy === "linkedin" ? "Importing…" : "Choose LinkedIn .zip"}
          </button>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted">
        Compliant by design: you upload your own LinkedIn export — Hirefly never scrapes LinkedIn.
      </p>

      {error && (
        <p className="mt-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
      )}

      {result && (
        <div className="glass-strong mt-8 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Review draft</h2>
            <span className="rounded-lg bg-accent/15 px-3 py-1 text-xs text-accent">
              from {result.source}
            </span>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <Row label="Name" value={result.profile.name || "—"} />
            <Row label="Headline" value={result.profile.headline || "—"} />
            <Row label="Location" value={result.profile.location || "—"} />
            <Row label="Skills" value={`${result.profile.skills.length} found`} />
            <Row label="Experience" value={`${result.profile.experiences.length} entries`} />
            <Row label="Education" value={`${result.profile.education.length} entries`} />
          </dl>

          {result.gap_questions.length > 0 && (
            <div className="mt-5 rounded-xl border border-border p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                A few things to confirm
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">
                {result.gap_questions.map((q, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-accent">?</span>
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-5 text-sm text-muted">
            Applying overwrites your current profile draft. You can fine-tune everything next.
          </p>
          <button
            onClick={apply}
            disabled={applying}
            className="mt-3 w-full rounded-xl bg-accent py-3 font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-50 glow-accent"
          >
            {applying ? "Applying…" : "Apply to my profile & review →"}
          </button>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col rounded-lg border border-border px-3 py-2">
      <span className="text-xs text-muted">{label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  );
}
