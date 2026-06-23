import Link from "next/link";

const nav = [
  { href: "/dashboard", label: "Overview", icon: "◧" },
  { href: "/dashboard/resume", label: "Resume Tailoring", icon: "✦" },
  { href: "/dashboard/agents", label: "AI Agents", icon: "⚡" },
  { href: "/u/ada", label: "My Portfolio", icon: "◑" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface/60 px-4 py-6 md:flex">
        <Link href="/" className="mb-8 flex items-center gap-2 px-2 font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-sm font-bold text-white">
            H
          </span>
          Hirefly
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-[var(--glass)] hover:text-foreground"
            >
              <span className="text-accent">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto glass rounded-xl p-4 text-xs text-muted">
          <p className="font-medium text-foreground">Free plan</p>
          <p className="mt-1">3 of 5 tailored resumes used this month.</p>
        </div>
      </aside>
      <main className="flex-1 bg-aurora">{children}</main>
    </div>
  );
}
