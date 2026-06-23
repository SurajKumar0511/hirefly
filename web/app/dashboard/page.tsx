import Link from "next/link";

const stats = [
  { label: "Applications", value: "12", sub: "3 interviewing" },
  { label: "Avg match score", value: "78%", sub: "across tailored resumes" },
  { label: "Profile views", value: "204", sub: "last 30 days" },
];

const pipeline = [
  { company: "Northwind", role: "Senior Frontend Engineer", status: "Interviewing", color: "var(--accent-2)" },
  { company: "Brightloom", role: "Product Engineer", status: "Applied", color: "var(--accent)" },
  { company: "Cobalt", role: "Full-stack Engineer", status: "Prep ready", color: "var(--accent-3)" },
];

export default function DashboardOverview() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Your workspace</h1>
      <p className="mt-1 text-muted">Here's your job hunt at a glance.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold">{s.value}</p>
            <p className="mt-1 text-xs text-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">
            Application pipeline
          </h2>
          <div className="glass overflow-hidden rounded-2xl">
            {pipeline.map((p, i) => (
              <div
                key={p.company}
                className={`flex items-center justify-between p-4 ${
                  i !== pipeline.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <div>
                  <p className="font-medium">{p.role}</p>
                  <p className="text-sm text-muted">{p.company}</p>
                </div>
                <span
                  className="rounded-lg px-3 py-1 text-xs font-medium"
                  style={{ background: `${p.color}1f`, color: p.color }}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">
            Quick actions
          </h2>
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard/import"
              className="rounded-2xl bg-accent p-4 text-sm font-medium text-white transition-transform hover:scale-[1.02] glow-accent"
            >
              ↥ Import a resume or LinkedIn
            </Link>
            <Link
              href="/dashboard/profile"
              className="glass rounded-2xl p-4 text-sm font-medium transition-colors hover:bg-[var(--glass-strong)]"
            >
              ◍ Edit my master profile
            </Link>
            <Link
              href="/dashboard/resume"
              className="glass rounded-2xl p-4 text-sm font-medium transition-colors hover:bg-[var(--glass-strong)]"
            >
              ✦ Tailor a resume to a job
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
