import { Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme.js";
import { toggleTheme } from "../lib/theme.js";

export default function ThemeToggle() {
  const theme = useTheme();
  const label = theme === "light" ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300"
    >
      {theme === "light" ? (
        <Sun size={15} strokeWidth={1.5} />
      ) : (
        <Moon size={15} strokeWidth={1.5} />
      )}
    </button>
  );
}
