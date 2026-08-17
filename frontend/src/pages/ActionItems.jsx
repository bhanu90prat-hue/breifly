import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Plug } from "lucide-react";
import { api } from "../api/client.js";
import { Button } from "../components/ui/button.jsx";
import { Card } from "../components/ui/card.jsx";
import { Input } from "../components/ui/input.jsx";
import { Select } from "../components/ui/select.jsx";
import { Dialog, DialogHeader } from "../components/ui/dialog.jsx";
import { Avatar } from "../components/ui/avatar.jsx";
import PriorityBadge from "../components/PriorityBadge.jsx";
import { cn } from "../lib/utils.js";

function fmtDate(iso) {
  if (!iso) return "No deadline";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "in_progress", label: "In progress" },
  { id: "overdue", label: "Overdue" },
  { id: "done", label: "Done" },
];

const STATUS_OPTIONS = [
  ["pending", "Pending"],
  ["in_progress", "In progress"],
  ["done", "Done"],
  ["overdue", "Overdue"],
];

const EMPTY_FORM = { title: "", assigneeId: "", deadline: "", priority: "medium" };

export default function ActionItems({ currentUser, onNotify }) {
  const [items, setItems] = useState([]);
  const [members, setMembers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    assigneeId: currentUser?.id || "",
  });

  const load = useCallback(async () => {
    try {
      const [it, mem] = await Promise.all([api.actionItems(), api.members()]);
      setItems(it);
      setMembers(mem);
    } catch (e) {
      onNotify(e.message, "error");
    }
  }, [onNotify]);

  useEffect(() => {
    load();
  }, [load]);

  const shown = filter === "all" ? items : items.filter((i) => i.status === filter);

  async function setStatus(item, status) {
    try {
      const updated = await api.updateActionItem(item.id, { status });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...updated } : i)));
    } catch (e) {
      onNotify(e.message, "error");
    }
  }

  async function createItem(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await api.createActionItem({
        title: form.title,
        assigneeId: form.assigneeId || null,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        priority: form.priority,
      });
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      await load();
      onNotify("Action item created");
    } catch (err) {
      onNotify(err.message, "error");
    }
  }

  async function removeItem(id) {
    try {
      await api.deleteActionItem(id);
      await load();
    } catch (e) {
      onNotify(e.message, "error");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium tracking-tight text-zinc-100">Action Items</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Who's doing what, by when.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus size={16} strokeWidth={1.5} />
          New
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-full px-3 py-1 text-xs transition-colors",
              filter === f.id
                ? "bg-zinc-100 font-medium text-zinc-950"
                : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200",
            )}
          >
            {f.label}
            <span className={cn("ml-1.5", filter === f.id ? "text-zinc-500" : "text-zinc-600")}>
              {f.id === "all" ? items.length : items.filter((i) => i.status === f.id).length}
            </span>
          </button>
        ))}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Task
                </th>
                <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Assignee
                </th>
                <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Deadline
                </th>
                <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Priority
                </th>
                <th className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Status
                </th>
                <th className="w-10 px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {shown.map((item) => (
                <tr key={item.id} className="group">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      {item.overdue && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                      )}
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-100">{item.title}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
                            {item.meeting && (
                              <span className="truncate">from {item.meeting.title}</span>
                            )}
                            {item.syncedTo && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-1.5 py-px text-[10px] font-medium text-indigo-400">
                                <Plug size={10} strokeWidth={1.5} />
                                {item.syncedTo}
                              </span>
                            )}
                          </div>
                        </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {item.assignee ? (
                      <span className="flex items-center gap-2 text-zinc-300">
                        <Avatar
                          name={item.assignee.name}
                          initials={item.assignee.initials}
                          seed={members.findIndex((m) => m.id === item.assigneeId)}
                          size={20}
                        />
                        {item.assignee.name}
                      </span>
                    ) : (
                      <span className="text-zinc-500">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-400">{fmtDate(item.deadline)}</td>
                  <td className="px-4 py-2.5">
                    <PriorityBadge priority={item.priority} />
                  </td>
                  <td className="px-4 py-2.5">
                    <Select
                      size="sm"
                      className="w-32"
                      value={item.status}
                      onChange={(e) => setStatus(item, e.target.value)}
                    >
                      {STATUS_OPTIONS.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="rounded-lg p-1.5 text-zinc-600 opacity-0 transition-opacity hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                      aria-label="Delete action item"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-zinc-500"
                  >
                    No action items match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader
          title="New action item"
          description="Assign it and set a deadline to keep follow-through."
          onClose={() => setDialogOpen(false)}
        />
        <form onSubmit={createItem} className="space-y-4 p-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Title</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What needs to happen?"
              required
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Assignee</label>
              <Select
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Deadline</label>
              <Input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Priority</label>
            <Select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
