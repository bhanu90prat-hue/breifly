import { useEffect, useState, useCallback } from "react";
import { Plug } from "lucide-react";
import { api } from "../api/client.js";
import { Button } from "../components/ui/button.jsx";
import { Card, CardContent } from "../components/ui/card.jsx";

const TYPE_LABELS = { task: "Task", meeting: "Meeting", channel: "Channel" };

const TYPE_TONES = {
  task: "bg-indigo-500/10 text-indigo-400",
  meeting: "bg-emerald-500/10 text-emerald-400",
  channel: "bg-amber-500/10 text-amber-400",
};

export default function Integrations({ onNotify }) {
  const [integrations, setIntegrations] = useState([]);
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    try {
      setIntegrations(await api.integrations());
    } catch (e) {
      onNotify(e.message, "error");
    }
  }, [onNotify]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(int) {
    setBusy(int.id);
    try {
      await api.toggleIntegration(int.id, !int.connected);
      await load();
      onNotify(`${int.name} ${int.connected ? "disconnected" : "connected"}`);
    } catch (e) {
      onNotify(e.message, "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium tracking-tight text-zinc-100">
            Integrations
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Connect the tools your team already uses.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((int) => (
          <Card key={int.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium ${
                    TYPE_TONES[int.type] || "bg-zinc-500/10 text-zinc-400"
                  }`}
                >
                  {int.icon || int.name[0]}
                </span>
                <Button
                  variant={int.connected ? "outline" : "primary"}
                  size="sm"
                  disabled={busy === int.id}
                  onClick={() => toggle(int)}
                >
                  {int.connected ? "Disconnect" : "Connect"}
                </Button>
              </div>
              <div className="mt-3">
                <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-100">
                  <Plug size={14} strokeWidth={1.5} className="text-zinc-500" />
                  {int.name}
                </div>
                <div className="mt-0.5 text-xs text-zinc-500">
                  {TYPE_LABELS[int.type] || int.type}
                  <span className="mx-1 text-zinc-700">·</span>
                  {int.connected ? (
                    <span className="text-emerald-400">Connected</span>
                  ) : (
                    <span className="text-zinc-600">Not connected</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
