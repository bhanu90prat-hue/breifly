import { Zap } from "lucide-react";
import { navigate, usePath } from "../../lib/router.js";
import ThemeToggle from "../../components/ThemeToggle.jsx";

const LINKS = [
  { to: "/contact", label: "Contact" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/cookies", label: "Cookies" },
];

export default function PublicShell({ authed, children }) {
  const path = usePath();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass sticky top-3 z-20 mx-3 mt-3 flex h-12 items-center justify-between px-3">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 rounded-lg px-2 py-1"
          aria-label="Briefly home"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <Zap size={15} strokeWidth={1.5} />
          </span>
          <span className="text-sm font-medium tracking-tight text-zinc-100">Briefly</span>
        </button>

        <nav className="hidden items-center gap-0.5 md:flex">
          {LINKS.map((link) => {
            const active = path === link.to;
            return (
              <button
                key={link.to}
                onClick={() => navigate(link.to)}
                className={`rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-indigo-500/10 font-medium text-zinc-50"
                    : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => navigate("/")}
            className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
          >
            {authed ? "Open app" : "Sign in"}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">{children}</main>

      <footer className="mx-3 mb-3 rounded-lg border border-zinc-800/70 bg-zinc-900/40 px-4 py-4">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-400">
              <Zap size={13} strokeWidth={1.5} />
            </span>
            <span className="text-xs text-zinc-500">
              © {new Date().getFullYear()} Briefly
            </span>
          </div>
          <div className="flex items-center gap-1">
            {LINKS.map((link) => (
              <button
                key={link.to}
                onClick={() => navigate(link.to)}
                className="rounded-lg px-2.5 py-1.5 text-xs text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-300"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
