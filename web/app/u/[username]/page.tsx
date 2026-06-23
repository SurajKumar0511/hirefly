import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "../../components/Reveal";
import { loadPublicProfile } from "@/lib/publicProfile";

export async function generateMetadata(
  props: PageProps<"/u/[username]">
): Promise<Metadata> {
  const { username } = await props.params;
  const profile = await loadPublicProfile(username);
  if (!profile) return { title: "Profile not found" };
  return {
    title: `${profile.name} — ${profile.headline}`,
    description: profile.about,
    openGraph: {
      title: `${profile.name} · Hirefly`,
      description: profile.headline,
      type: "profile",
    },
  };
}

export default async function PortfolioPage(props: PageProps<"/u/[username]">) {
  const { username } = await props.params;
  const profile = await loadPublicProfile(username);
  if (!profile) notFound();

  const accent = profile.accent;

  return (
    <div
      className="bg-aurora min-h-screen"
      style={{ "--accent": accent } as React.CSSProperties}
    >
      <div className="mx-auto max-w-3xl px-6 py-20">
        {/* Hero */}
        <Reveal>
          <div className="glass-strong rounded-3xl p-10 text-center">
            <div
              className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-2xl text-2xl font-bold text-white glow-accent"
              style={{ background: accent }}
            >
              {profile.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {profile.name}
            </h1>
            <p className="mt-2 text-muted">{profile.headline}</p>
            <p className="mt-1 text-sm text-muted">{profile.location}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {profile.links.map((l) => (
                <a
                  key={l.label}
                  href={l.url}
                  className="glass rounded-xl px-4 py-2 text-sm transition-colors hover:bg-[var(--glass-strong)]"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        {/* About */}
        <Reveal delay={0.05}>
          <section className="mt-10">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted">
              About
            </h2>
            <p className="leading-relaxed text-foreground/90">{profile.about}</p>
          </section>
        </Reveal>

        {/* Experience timeline */}
        <Reveal delay={0.05}>
          <section className="mt-12">
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-muted">
              Experience
            </h2>
            <div className="relative space-y-6 border-l border-border pl-6">
              {profile.experiences.map((exp) => (
                <div key={`${exp.company}-${exp.start}`} className="relative">
                  <span
                    className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full"
                    style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
                  />
                  <div className="glass rounded-2xl p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{exp.role}</h3>
                      <span className="font-mono text-xs text-muted">
                        {exp.start} — {exp.end}
                      </span>
                    </div>
                    <p className="text-sm text-accent">{exp.company}</p>
                    <ul className="mt-3 space-y-1.5 text-sm text-muted">
                      {exp.highlights.map((h, i) => (
                        <li key={i} className="flex gap-2">
                          <span style={{ color: accent }}>▹</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Education */}
        {profile.education.length > 0 && (
          <Reveal delay={0.05}>
            <section className="mt-12">
              <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-muted">
                Education
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {profile.education.map((ed, i) => (
                  <div key={i} className="glass rounded-2xl p-5">
                    <h3 className="font-semibold">{ed.school}</h3>
                    <p className="mt-1 text-sm text-muted">
                      {[ed.degree, ed.field].filter(Boolean).join(", ")}
                    </p>
                    {(ed.start || ed.end) && (
                      <p className="mt-1 font-mono text-xs text-muted">
                        {ed.start} — {ed.end}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </Reveal>
        )}

        {/* Projects */}
        <Reveal delay={0.05}>
          <section className="mt-12">
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-muted">
              Projects
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.projects.map((p) => (
                <div key={p.name} className="glass rounded-2xl p-5">
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="mt-1 text-sm text-muted">{p.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md px-2 py-0.5 text-xs"
                        style={{ background: `${accent}1f`, color: accent }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Skills */}
        <Reveal delay={0.05}>
          <section className="mt-12">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s} className="glass rounded-lg px-3 py-1.5 text-sm">
                  {s}
                </span>
              ))}
            </div>
          </section>
        </Reveal>

        <footer className="mt-16 text-center text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-foreground">
            Made with <span style={{ color: accent }}>Hirefly</span> — make yours →
          </Link>
        </footer>
      </div>
    </div>
  );
}
