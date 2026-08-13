import { Card } from "./ui/card.jsx";
import { cn } from "../lib/utils.js";

export function StatCard({ label, value, sub, tone = "default" }) {
  return (
    <Card className="p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-medium tracking-tight text-zinc-100">
          {value}
        </span>
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            tone === "success" && "bg-emerald-400",
            tone === "danger" && "bg-red-400",
            tone === "accent" && "bg-indigo-400",
            tone === "primary" && "bg-indigo-400",
          )}
        />
      </div>
      <div className="mt-1 text-xs text-zinc-500">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-red-400">{sub}</div>}
    </Card>
  );
}

export function ProgressRing({ value, size = 96, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgb(39 39 42)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#6366f1"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-zinc-100">
        {value}%
      </div>
    </div>
  );
}

export function Bar({ data, height = 120 }) {
  const max = Math.max(...data.map((d) => d.completed), 1);
  return (
    <div className="flex h-full items-end justify-between gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div
          key={i}
          className="flex flex-1 flex-col items-center gap-1.5"
          title={`${d.label}: ${d.completed}`}
        >
          <div className="flex h-full w-full items-end overflow-hidden rounded-md bg-zinc-800/60">
            <div
              className="w-full rounded-md bg-indigo-500"
              style={{ height: `${Math.max((d.completed / max) * 100, 4)}%` }}
            />
          </div>
          <span className="text-[10px] leading-none text-zinc-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
