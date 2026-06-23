import Link from "next/link";
import SiteNav from "./components/SiteNav";
import HeroScene from "./components/three/HeroScene";
import Reveal from "./components/Reveal";

const pillars = [
  {
    tag: "Import once",
    title: "Profile Intelligence",
    body: "Upload a resume or your LinkedIn export and AI parses it into one canonical master profile. It asks smart follow-ups to fill the gaps.",
    accent: "var(--accent)",
  },
  {
    tag: "Tailored, not generic",
    title: "Resume Builder",
    body: "Paste a job description and get an ATS-safe resume tailored to it — with a match score, keyword-gap analysis, and a cover letter.",
    accent: "var(--accent-2)",
  },
  {
    tag: "A shareable identity",
    title: "Interactive Portfolio",
    body: "Publish a living, animated career page at hirefly.app/u/you. Drop it in your resume, email signature, and LinkedIn.",
    accent: "var(--accent-3)",
  },
  {
    tag: "Your job-hunting team",
    title: "AI Agents",
    body: "Agents discover matching jobs, rank them by fit with plain-language reasoning, and prep a per-job package you approve with one click.",
    accent: "var(--accent)",
  },
];

const steps = [
  { n: "01", t: "Import", d: "Resume, LinkedIn export, or manual entry — once." },
  { n: "02", t: "Tailor", d: "Per-job resumes and cover letters, ATS-clean." },
  { n: "03", t: "Publish", d: "An interactive portfolio link that's all you." },
  { n: "04", t: "Apply", d: "Agents find, rank, and prep. You approve." },
];

export default function Home() {
  return (
    <div className="bg-aurora flex min-h-screen flex-col">
      <SiteNav />

      {/* Hero */}
      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <div className="pointer-events-none absolute inset-0 -z-0 h-[120%]">
          <HeroScene />
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <span className="glass mb-6 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide text-muted">
            AI-powered career platform
          </span>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
            Your whole job hunt,
            <br />
            <span className="text-gradient">run by AI you control.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Import your details once. Generate tailored resumes per job, publish an
            interactive portfolio, and deploy agents that find, rank, and prep applications —
            you approve every send.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-accent px-6 py-3 font-medium text-white transition-transform hover:scale-[1.03] glow-accent"
            >
              Build my profile
            </Link>
            <Link
              href="/u/ada"
              className="glass rounded-xl px-6 py-3 font-medium transition-colors hover:bg-[var(--glass-strong)]"
            >
              See a live portfolio →
            </Link>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section id="features" className="mx-auto w-full max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            Four pillars, one master profile
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
            Everything reads from a single source of truth — import once, use everywhere.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <div className="glass group h-full rounded-2xl p-7 transition-colors hover:bg-[var(--glass-strong)]">
                <div
                  className="mb-4 inline-flex rounded-lg px-3 py-1 text-xs font-medium"
                  style={{ background: `${p.accent}1f`, color: p.accent }}
                >
                  {p.tag}
                </div>
                <h3 className="text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto w-full max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            How it works
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08}>
              <div className="glass h-full rounded-2xl p-6">
                <div className="font-mono text-sm text-accent">{s.n}</div>
                <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-28 pt-10">
        <Reveal>
          <div className="glass-strong relative overflow-hidden rounded-3xl px-8 py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Stop rewriting your resume.{" "}
              <span className="text-gradient">Start applying smarter.</span>
            </h2>
            <Link
              href="/dashboard"
              className="mt-8 inline-block rounded-xl bg-accent px-7 py-3 font-medium text-white transition-transform hover:scale-[1.03] glow-accent"
            >
              Get started free
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} Hirefly · Built with assisted-apply, not auto-spam.
      </footer>
    </div>
  );
}
