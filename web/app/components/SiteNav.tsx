import Link from "next/link";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/u/ada", label: "Demo portfolio" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-50 w-full">
      <nav className="glass-strong mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-2xl px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-sm font-bold text-white glow-accent">
            H
          </span>
          Hirefly
        </Link>
        <div className="hidden items-center gap-7 text-sm text-muted md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </div>
        <Link
          href="/dashboard"
          className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.03] glow-accent"
        >
          Get started
        </Link>
      </nav>
    </header>
  );
}
