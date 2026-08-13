import { useEffect, useState, useCallback } from "react";
import { TrendingUp } from "lucide-react";
import { api } from "../api/client.js";
import { Card, CardContent } from "./ui/card.jsx";
import { Avatar } from "./ui/avatar.jsx";

export default function WeeklySummary({ onNotify }) {
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api.weeklySummary());
    } catch (e) {
      onNotify(e.message, "error");
    }
  }, [onNotify]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) return null;

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <TrendingUp size={16} strokeWidth={1.5} />
          </span>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Weekly summary
            </div>
            <div className="text-sm font-medium tracking-tight text-zinc-100">
              {data.headline}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-right">
            <div className="text-base font-medium tracking-tight text-zinc-100">
              {data.completionRate}%
            </div>
            <div className="text-[11px] text-zinc-500">completion</div>
          </div>
          <div className="text-right">
            <div className="text-base font-medium tracking-tight text-zinc-100">
              {data.itemsCompleted}/{data.itemsCreated}
            </div>
            <div className="text-[11px] text-zinc-500">items done</div>
          </div>
          <div className="text-right">
            <div className="text-base font-medium tracking-tight text-zinc-100">
              {data.meetingsThisWeek}
            </div>
            <div className="text-[11px] text-zinc-500">meetings</div>
          </div>
          <div className="text-right">
            <div className="text-base font-medium tracking-tight text-zinc-100">
              {data.overdueCount}
            </div>
            <div className="text-[11px] text-zinc-500">overdue</div>
          </div>
        </div>
      </CardContent>
      {data.topPerformers?.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 border-t border-zinc-800 px-4 py-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-600">
            Top performers
          </span>
          {data.topPerformers.slice(0, 3).map((p, i) => (
            <div key={p.id} className="flex items-center gap-2">
              <Avatar name={p.name} initials={p.initials} seed={i} size={20} />
              <span className="text-xs text-zinc-300">{p.name}</span>
              <span className="text-[11px] font-medium text-emerald-400">{p.rate}%</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
