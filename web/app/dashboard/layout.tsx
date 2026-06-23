"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";

const nav = [
  { href: "/dashboard", label: "Overview", icon: "◧" },
  { href: "/dashboard/profile", label: "My Profile", icon: "◍" },
  { href: "/dashboard/import", label: "Import", icon: "↥" },
  { href: "/dashboard/resume", label: "Resume Tailoring", icon: "✦" },
  { href: "/dashboard/agents", label: "AI Agents", icon: "⚡" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Client-side guard: bounce to /login once the initial check finishes.
  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="bg-aurora grid min-h-screen place-items-center text-sm text-muted">
        Loading your workspace…
      </div>
    );
  }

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
          {nav.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-[var(--glass-strong)] text-foreground"
                    : "text-muted hover:bg-[var(--glass)] hover:text-foreground"
                }`}
              >
                <span className="text-accent">{n.icon}</span>
                {n.label}
              </Link>
            );
          })}
          <a
            href={`/u/${user.username}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-[var(--glass)] hover:text-foreground"
          >
            <span className="text-accent">◑</span>
            My Portfolio ↗
          </a>
        </nav>

        <div className="mt-auto">
          <div className="glass rounded-xl p-4 text-xs">
            <p className="font-medium text-foreground">{user.username}</p>
            <p className="mt-0.5 truncate text-muted">{user.email}</p>
            <button
              onClick={logout}
              className="mt-3 w-full rounded-lg border border-border py-1.5 text-muted transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 bg-aurora">{children}</main>
    </div>
  );
}
