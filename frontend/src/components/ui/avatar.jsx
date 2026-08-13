import { cn } from "../../lib/utils.js";

const PALETTE = [
  "bg-indigo-500",
  "bg-sky-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-rose-500",
  "bg-violet-500",
];

function Avatar({ name, initials, size = 24, seed = 0, className }) {
  const bg = PALETTE[seed % PALETTE.length];
  const label =
    initials ||
    name
      ?.split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  return (
    <span
      title={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium text-white",
        bg,
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {label}
    </span>
  );
}

export { Avatar };
