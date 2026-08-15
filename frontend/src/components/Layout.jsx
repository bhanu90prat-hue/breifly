import { useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  Video,
  Plug,
  Zap,
  Search,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { cn } from "../lib/utils.js";
import { Avatar } from "./ui/avatar.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "actionItems", label: "Action Items", icon: ListChecks },
  { id: "meetings", label: "Meetings", icon: Video },
  { id: "integrations", label: "Integrations", icon: Plug },
];

const TITLES = {
  dashboard: "Overview",
  actionItems: "Action Items",
  meetings: "Meetings",
  integrations: "Integrations",
};

export default function Layout({
  page,
  onNavigate,
  onOpenCommand,
  user,
  onLogout,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <div className="flex">
        {/* Layer 2 — Sidebar (glass) */}
        <aside className="glass sticky top-3 z-20 m-3 hidden h-[calc(100vh-24px)] w-60 shrink-0 flex-col p-3 lg:flex">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <Zap size={15} strokeWidth={1.5} />
            </span>
            <span className="text-sm font-medium tracking-tight text-zinc-100">
              Briefly
            </span>
          </div>

          <nav className="mt-4 flex flex-col gap-0.5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-indigo-500/10 font-medium text-zinc-50"
                      : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200",
                  )}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    className={cn(active ? "text-indigo-400" : "text-zinc-600")}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/80 p-3">
              <div className="text-xs font-medium text-zinc-200">Pro plan</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">Unlimited meetings</div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Layer 2 — Topbar (glass) */}
          <header className="glass sticky top-3 z-20 mx-3 mt-3 flex h-12 items-center justify-between px-3">
            <div className="flex items-center gap-2 px-2">
              <span className="text-sm font-medium tracking-tight text-zinc-100">
                {TITLES[page] || "Overview"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onOpenCommand}
                className="flex h-8 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 text-sm text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300"
              >
                <Search size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Search or jump to</span>
                <kbd className="ml-1 rounded border border-zinc-700 px-1.5 text-[10px] text-zinc-500">
                  ⌘K
                </kbd>
              </button>

              <ThemeToggle />

              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live
              </span>

              <div className="relative ml-1 flex items-center gap-2 rounded-lg px-1.5 py-1">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg"
                  aria-label="Account menu"
                >
                  <Avatar
                    name={user?.name}
                    initials={user?.initials}
                    seed={1}
                    size={26}
                  />
                  <div className="hidden flex-col text-left leading-tight md:flex">
                    <span className="text-xs font-medium text-zinc-200">
                      {user?.name}
                    </span>
                    <span className="text-[10px] text-zinc-500">{user?.role}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    strokeWidth={1.5}
                    className="hidden text-zinc-500 md:block"
                  />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="glass absolute right-0 top-11 z-30 w-52 p-1.5">
                      <div className="px-2.5 py-2">
                        <div className="truncate text-sm font-medium text-zinc-100">
                          {user?.name}
                        </div>
                        <div className="truncate text-xs text-zinc-500">
                          {user?.email}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onLogout?.();
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100"
                      >
                        <LogOut size={15} strokeWidth={1.5} />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
