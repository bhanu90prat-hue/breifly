import { useEffect, useState, useCallback } from "react";
import { api } from "../api/client.js";
import { Button } from "../components/ui/button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card.jsx";
import { Avatar } from "../components/ui/avatar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import WeeklySummary from "../components/WeeklySummary.jsx";
import { StatCard, ProgressRing, Bar } from "../components/Charts.jsx";

function fmtDate(iso) {
  if (!iso) return "No deadline";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Dashboard({ onNavigate, onNotify }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setData(await api.dashboard());
    } catch (e) {
      onNotify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
        Loading…
      </div>
    );
  }
  if (!data) return null;

  const { stats, upcoming, byAssignee, trend, recentMeetings } = data;
  const hasData = stats.total > 0 || recentMeetings.length > 0;

  if (!hasData) {
    return (
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-medium tracking-tight text-zinc-100">Overview</h1>
            <p className="mt-0.5 text-sm text-zinc-500">
              Follow-through across the team at a glance.
            </p>
          </div>
          <Button onClick={() => onNavigate("actionItems")}>New action item</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium tracking-tight text-zinc-100">Overview</h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Follow-through across the team at a glance.
          </p>
        </div>
        <Button onClick={() => onNavigate("actionItems")}>New action item</Button>
      </div>

      <WeeklySummary onNotify={onNotify} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Action items" value={stats.total} tone="primary" />
        <StatCard label="Completion rate" value={`${stats.completionRate}%`} tone="success" />
        <StatCard label="Overdue" value={stats.overdue} tone="danger" sub="needs attention" />
        <StatCard label="In progress" value={stats.inProgress} tone="accent" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Completion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-5">
              <ProgressRing value={stats.completionRate} />
              <div className="space-y-1 text-sm">
                <div className="text-zinc-300">
                  <span className="font-medium text-zinc-100">{stats.done}</span> done
                </div>
                <div className="text-zinc-300">
                  <span className="font-medium text-zinc-100">{stats.total - stats.done}</span>{" "}
                  remaining
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {byAssignee.map((m, i) => (
                <div key={m.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Avatar name={m.name} initials={m.initials} seed={i} size={18} />
                      {m.name}
                    </span>
                    <span className="font-medium text-zinc-300">{m.completionRate}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${m.completionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This week</CardTitle>
          </CardHeader>
          <CardContent>
            <Bar data={trend} />
            <p className="mt-3 text-[11px] text-zinc-600">
              Action items completed per day
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming deadlines</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {upcoming.length === 0 && (
              <p className="py-6 text-center text-sm text-zinc-500">No upcoming deadlines.</p>
            )}
            <ul className="divide-y divide-zinc-800/60">
              {upcoming.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-zinc-200">{item.title}</div>
                    <div className="text-xs text-zinc-500">
                      {item.assignee ? item.assignee.name : "Unassigned"} · due{" "}
                      {fmtDate(item.deadline)}
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent meetings</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <ul className="divide-y divide-zinc-800/60">
              {recentMeetings.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2.5">
                  <span className="shrink-0 rounded border border-zinc-800 bg-zinc-800/60 px-1.5 py-0.5 text-[10px] text-zinc-400">
                    {m.source}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-zinc-200">{m.title}</div>
                    <div className="text-xs text-zinc-500">
                      {fmtDate(m.startedAt)} · {m.durationMin || "—"} min ·{" "}
                      {m.attendees?.length ?? 0} attendees
                    </div>
                  </div>
                  <StatusBadge
                    status={m.status === "processed" ? "done" : "in_progress"}
                  />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
