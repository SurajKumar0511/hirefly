"use client";

import { useEffect, useState } from "react";
import { getMyProfile, updateMyProfile } from "@/lib/api";
import { emptyProfile, type ProfileUpdate } from "@/lib/types";

export default function ProfileEditor() {
  const [p, setP] = useState<ProfileUpdate>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [skillDraft, setSkillDraft] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const profile = await getMyProfile();
        // Editor owns everything except the fixed username.
        setP({
          name: profile.name,
          headline: profile.headline,
          location: profile.location,
          about: profile.about,
          accent: profile.accent,
          skills: profile.skills,
          experiences: profile.experiences,
          education: profile.education,
          projects: profile.projects,
          links: profile.links,
        });
      } catch {
        /* keep empty */
      }
      setLoading(false);
    })();
  }, []);

  function set<K extends keyof ProfileUpdate>(key: K, value: ProfileUpdate[K]) {
    setP((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    try {
      await updateMyProfile(p);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-10 text-sm text-muted">Loading profile…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Master Profile</h1>
          <p className="mt-1 text-sm text-muted">
            The single source of truth — resumes, your portfolio, and agents all read from this.
          </p>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] disabled:opacity-50 glow-accent"
        >
          {saving ? "Saving…" : saved ? "Saved ✓" : "Save changes"}
        </button>
      </div>

      {/* Basics */}
      <Card title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Full name" value={p.name} onChange={(v) => set("name", v)} />
          <Text label="Headline" value={p.headline} onChange={(v) => set("headline", v)} />
          <Text label="Location" value={p.location} onChange={(v) => set("location", v)} />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Accent color</span>
            <input
              type="color"
              value={p.accent}
              onChange={(e) => set("accent", e.target.value)}
              className="h-10 w-20 cursor-pointer rounded-lg border border-border bg-surface/60"
            />
          </label>
        </div>
        <Area label="About" value={p.about} onChange={(v) => set("about", v)} rows={4} />
      </Card>

      {/* Skills */}
      <Card title="Skills">
        <div className="flex flex-wrap gap-2">
          {p.skills.map((s, i) => (
            <button
              key={`${s}-${i}`}
              onClick={() => set("skills", p.skills.filter((_, j) => j !== i))}
              className="glass rounded-lg px-3 py-1.5 text-sm transition-colors hover:bg-red-500/10"
              title="Click to remove"
            >
              {s} ✕
            </button>
          ))}
        </div>
        <input
          value={skillDraft}
          onChange={(e) => setSkillDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && skillDraft.trim()) {
              e.preventDefault();
              set("skills", [...p.skills, skillDraft.trim()]);
              setSkillDraft("");
            }
          }}
          placeholder="Type a skill and press Enter"
          className="mt-3 w-full rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-accent"
        />
      </Card>

      {/* Experience */}
      <ListCard
        title="Experience"
        items={p.experiences}
        onAdd={() =>
          set("experiences", [
            ...p.experiences,
            { role: "", company: "", start: "", end: "", highlights: [] },
          ])
        }
        onRemove={(i) => set("experiences", p.experiences.filter((_, j) => j !== i))}
        render={(exp, i) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Role" value={exp.role} onChange={(v) => updateItem("experiences", i, "role", v)} />
              <Text label="Company" value={exp.company} onChange={(v) => updateItem("experiences", i, "company", v)} />
              <Text label="Start" value={exp.start} onChange={(v) => updateItem("experiences", i, "start", v)} />
              <Text label="End" value={exp.end} onChange={(v) => updateItem("experiences", i, "end", v)} />
            </div>
            <Area
              label="Highlights (one per line)"
              value={exp.highlights.join("\n")}
              onChange={(v) => updateItem("experiences", i, "highlights", v.split("\n").filter(Boolean))}
              rows={3}
            />
          </>
        )}
      />

      {/* Education */}
      <ListCard
        title="Education"
        items={p.education}
        onAdd={() =>
          set("education", [...p.education, { school: "", degree: "", field: "", start: "", end: "" }])
        }
        onRemove={(i) => set("education", p.education.filter((_, j) => j !== i))}
        render={(ed, i) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Text label="School" value={ed.school} onChange={(v) => updateItem("education", i, "school", v)} />
            <Text label="Degree" value={ed.degree} onChange={(v) => updateItem("education", i, "degree", v)} />
            <Text label="Field" value={ed.field} onChange={(v) => updateItem("education", i, "field", v)} />
            <div className="grid grid-cols-2 gap-3">
              <Text label="Start" value={ed.start} onChange={(v) => updateItem("education", i, "start", v)} />
              <Text label="End" value={ed.end} onChange={(v) => updateItem("education", i, "end", v)} />
            </div>
          </div>
        )}
      />

      {/* Projects */}
      <ListCard
        title="Projects"
        items={p.projects}
        onAdd={() => set("projects", [...p.projects, { name: "", description: "", tags: [], link: "" }])}
        onRemove={(i) => set("projects", p.projects.filter((_, j) => j !== i))}
        render={(pr, i) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Name" value={pr.name} onChange={(v) => updateItem("projects", i, "name", v)} />
              <Text label="Link" value={pr.link ?? ""} onChange={(v) => updateItem("projects", i, "link", v)} />
            </div>
            <Area label="Description" value={pr.description} onChange={(v) => updateItem("projects", i, "description", v)} rows={2} />
            <Text
              label="Tags (comma-separated)"
              value={pr.tags.join(", ")}
              onChange={(v) => updateItem("projects", i, "tags", v.split(",").map((t) => t.trim()).filter(Boolean))}
            />
          </>
        )}
      />

      {/* Links */}
      <ListCard
        title="Links"
        items={p.links}
        onAdd={() => set("links", [...p.links, { label: "", url: "" }])}
        onRemove={(i) => set("links", p.links.filter((_, j) => j !== i))}
        render={(ln, i) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Text label="Label" value={ln.label} onChange={(v) => updateItem("links", i, "label", v)} />
            <Text label="URL" value={ln.url} onChange={(v) => updateItem("links", i, "url", v)} />
          </div>
        )}
      />

      <button
        onClick={save}
        disabled={saving}
        className="mt-8 w-full rounded-xl bg-accent py-3 font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-50 glow-accent"
      >
        {saving ? "Saving…" : saved ? "Saved ✓" : "Save changes"}
      </button>
    </div>
  );

  // Generic nested-array field updater.
  function updateItem<K extends keyof ProfileUpdate>(
    key: K,
    index: number,
    field: string,
    value: unknown
  ) {
    setP((prev) => {
      const arr = [...(prev[key] as unknown[])];
      arr[index] = { ...(arr[index] as object), [field]: value };
      return { ...prev, [key]: arr } as ProfileUpdate;
    });
    setSaved(false);
  }
}

// ---------- presentational helpers ----------
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass mt-6 rounded-2xl p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted">{title}</h2>
      {children}
    </section>
  );
}

function ListCard<T>({
  title,
  items,
  onAdd,
  onRemove,
  render,
}: {
  title: string;
  items: T[];
  onAdd: () => void;
  onRemove: (i: number) => void;
  render: (item: T, i: number) => React.ReactNode;
}) {
  return (
    <section className="glass mt-6 rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">{title}</h2>
        <button onClick={onAdd} className="rounded-lg border border-border px-3 py-1 text-sm transition-colors hover:bg-[var(--glass)]">
          + Add
        </button>
      </div>
      <div className="flex flex-col gap-5">
        {items.length === 0 && <p className="text-sm text-muted">Nothing yet — click “Add”.</p>}
        {items.map((item, i) => (
          <div key={i} className="rounded-xl border border-border p-4">
            <div className="mb-3 flex justify-end">
              <button onClick={() => onRemove(i)} className="text-xs text-muted hover:text-red-400">
                Remove
              </button>
            </div>
            {render(item, i)}
          </div>
        ))}
      </div>
    </section>
  );
}

function Text({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}

function Area({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className="mt-4 flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="resize-none rounded-xl border border-border bg-surface/60 px-4 py-2.5 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}
