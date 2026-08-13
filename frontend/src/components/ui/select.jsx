import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils.js";

function Select({ className, size = "md", children, ...props }) {
  return (
    <div className={cn("relative", className)}>
      <select
        className={cn(
          "w-full appearance-none rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-100 transition-colors focus-visible:border-indigo-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50",
          size === "sm" ? "h-7 pr-7 pl-2 text-xs" : "h-9 px-3 pr-8 text-sm",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500"
      />
    </div>
  );
}

export { Select };
