import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  Video,
  Plug,
  CornerDownLeft,
  Search,
  Plus,
} from "lucide-react";
import { cn } from "../lib/utils.js";

const COMMANDS = [
  { id: "nav-dashboard", section: "Navigate", label: "Dashboard", icon: LayoutDashboard, action: "dashboard" },
  { id: "nav-actions", section: "Navigate", label: "Action Items", icon: ListChecks, action: "actionItems" },
  { id: "nav-meetings", section: "Navigate", label: "Meetings", icon: Video, action: "meetings" },
  { id: "nav-integrations", section: "Navigate", label: "Integrations", icon: Plug, action: "integrations" },
  { id: "create-action", section: "Actions", label: "Create action item", icon: Plus, action: "create" },
];

export default function CommandPalette({ open, onOpenChange, onNavigate }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => c.label.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  if (!open) return null;

  const run = (cmd) => {
    onOpenChange(false);
    if (cmd.action === "create") onNavigate("actionItems");
    else onNavigate(cmd.action);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[index]) {
      run(results[index]);
    }
  };

  let lastSection = "";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh]">
      <div
        className="fixed inset-0 bg-zinc-950/70"
        onClick={() => onOpenChange(false)}
      />
      <div className="glass w-full max-w-md overflow-hidden" role="dialog" aria-label="Command palette">
        <div className="flex items-center gap-2 border-b border-white/5 px-4">
          <Search size={15} strokeWidth={1.5} className="text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search or jump to..."
            className="h-11 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <kbd className="rounded border border-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-500">
            ESC
          </kbd>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {results.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-zinc-500">
              No results for “{query}”
            </p>
          )}
          {results.map((cmd, i) => {
            const showSection = cmd.section !== lastSection;
            lastSection = cmd.section;
            const Icon = cmd.icon;
            return (
              <div key={cmd.id}>
                {showSection && (
                  <div className="px-3 pb-1 pt-3 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                    {cmd.section}
                  </div>
                )}
                <button
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => run(cmd)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm",
                    i === index
                      ? "bg-indigo-500/10 text-zinc-50"
                      : "text-zinc-400 hover:text-zinc-100",
                  )}
                >
                  <Icon size={15} strokeWidth={1.5} className="shrink-0 text-zinc-500" />
                  <span className="flex-1">{cmd.label}</span>
                  {i === index && (
                    <CornerDownLeft size={13} strokeWidth={1.5} className="text-zinc-600" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <div className="border-t border-white/5 px-4 py-2 text-[11px] text-zinc-600">
          ↑↓ to navigate · Enter to select
        </div>
      </div>
    </div>
  );
}
