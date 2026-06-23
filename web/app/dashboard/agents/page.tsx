const agents = [
  {
    name: "Discovery Agent",
    desc: "Pulls matching jobs from job-board APIs (Adzuna / JSearch), dedupes, and embeds them.",
    status: "Idle",
    color: "var(--muted)",
  },
  {
    name: "Shortlisting Agent",
    desc: "Ranks jobs by fit with vector similarity + LLM reasoning, explaining why and flagging gaps.",
    status: "8 ranked",
    color: "var(--accent-2)",
  },
  {
    name: "Application-Prep Agent",
    desc: "Assembles a per-job package — tailored resume, cover letter, pre-filled fields — for your approval.",
    status: "2 ready to review",
    color: "var(--accent)",
  },
  {
    name: "One-Click Assisted Apply",
    desc: "You approve; the package is ready to submit. No autonomous sending — compliant by design.",
    status: "Human-in-the-loop",
    color: "var(--accent-3)",
  },
];

export default function AgentsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">AI Agents</h1>
      <p className="mt-1 max-w-2xl text-muted">
        Your job-hunting team. Each agent is an orchestrated LLM pipeline that produces
        structured output you approve — never an autonomous bot clicking around the web.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {agents.map((a) => (
          <div key={a.name} className="glass flex flex-col rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{a.name}</h3>
              <span
                className="rounded-lg px-3 py-1 text-xs font-medium"
                style={{ background: `${a.color}1f`, color: a.color }}
              >
                {a.status}
              </span>
            </div>
            <p className="mt-2 flex-1 text-sm text-muted">{a.desc}</p>
            <button className="mt-4 self-start rounded-xl border border-border px-4 py-2 text-sm transition-colors hover:bg-[var(--glass)]">
              Configure →
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 glass rounded-2xl border-l-2 border-accent p-5 text-sm text-muted">
        <span className="font-medium text-foreground">Compliance note:</span> Full
        auto-submit is intentionally out of scope — it violates most job-board terms and
        risks bans on your accounts. Hirefly preps; you approve.
      </div>
    </div>
  );
}
