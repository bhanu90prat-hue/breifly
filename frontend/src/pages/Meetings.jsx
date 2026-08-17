import { useEffect, useState, useCallback } from "react";
import { Plus, Mic, Sparkles, Plug } from "lucide-react";
import { api } from "../api/client.js";
import { Button } from "../components/ui/button.jsx";
import { Card, CardContent } from "../components/ui/card.jsx";
import { Input } from "../components/ui/input.jsx";
import { Textarea } from "../components/ui/textarea.jsx";
import { Dialog, DialogHeader } from "../components/ui/dialog.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const EMPTY_FORM = { title: "", source: "manual", content: "" };

export default function Meetings({ onNotify }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [processing, setProcessing] = useState(null);

  const load = useCallback(async () => {
    try {
      setMeetings(await api.meetings());
    } catch (e) {
      onNotify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    load();
  }, [load]);

  async function recordMeeting(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await api.createMeeting({
        title: form.title,
        source: form.source,
        content: form.content,
      });
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      await load();
      onNotify("Meeting recorded");
    } catch (err) {
      onNotify(err.message, "error");
    }
  }

  async function processMeeting(id) {
    setProcessing(id);
    try {
      await api.processMeeting(id);
      await load();
      onNotify("Meeting processed into action items");
    } catch (e) {
      onNotify(e.message, "error");
    } finally {
      setProcessing(null);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium tracking-tight text-zinc-100">Meetings</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Record and process team meetings.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus size={16} strokeWidth={1.5} />
          Record
        </Button>
      </div>

      {meetings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
              <Mic size={18} strokeWidth={1.5} />
            </span>
            <div>
              <div className="text-sm font-medium text-zinc-200">No meetings yet</div>
              <div className="mt-1 text-xs text-zinc-500">
                Record the first meeting to get action items extracted.
              </div>
            </div>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              Record a meeting
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {meetings.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Mic size={16} strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-zinc-100">
                        {m.title}
                      </span>
                      <StatusBadge
                        status={m.status === "processed" ? "done" : "in_progress"}
                      />
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {fmtDate(m.startedAt)} · {m.durationMin || "—"} min ·{" "}
                      {m.attendees?.length ?? 0} attendees · via {m.source}
                    </div>
                    {m.pushedTo?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-600">
                          Pushed to
                        </span>
                        {m.pushedTo.map((tool) => (
                          <span
                            key={tool}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-1.5 py-px text-[10px] font-medium text-indigo-400"
                          >
                            <Plug size={10} strokeWidth={1.5} />
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                    {m.actionItems?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.actionItems.map((a) => (
                          <span
                            key={a.id}
                            className="rounded-full border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 text-[11px] text-zinc-400"
                          >
                            {a.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={m.status === "processed" || processing === m.id}
                    onClick={() => processMeeting(m.id)}
                  >
                    <Sparkles size={14} strokeWidth={1.5} />
                    {processing === m.id ? "Processing…" : "Process"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader
          title="Record a meeting"
          description="Paste a transcript to extract action items."
          onClose={() => setDialogOpen(false)}
        />
        <form onSubmit={recordMeeting} className="space-y-4 p-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Title</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Weekly sync — Nov 8"
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Source</label>
            <Input
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              placeholder="manual"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Transcript</label>
            <Textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Paste the meeting transcript here…"
              rows={6}
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Record
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
