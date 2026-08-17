import { useEffect, useState, useCallback, useRef } from "react";
import { Plug, RefreshCw, Link2, Unplug, ExternalLink } from "lucide-react";
import { api } from "../api/client.js";
import { Button } from "../components/ui/button.jsx";
import { Card, CardContent } from "../components/ui/card.jsx";

const TYPE_LABELS = { task: "Task", meeting: "Meeting", channel: "Channel" };

const TYPE_TONES = {
  task: "bg-indigo-500/10 text-indigo-400",
  meeting: "bg-emerald-500/10 text-emerald-400",
  channel: "bg-amber-500/10 text-amber-400",
};

function fmtDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function tokenStatusMeta(status) {
  switch (status) {
    case "valid":
      return { label: "Token valid", className: "text-emerald-400" };
    case "expiring_soon":
      return { label: "Token expiring soon", className: "text-amber-400" };
    case "expired":
      return { label: "Token expired", className: "text-red-400" };
    default:
      return { label: "No token", className: "text-zinc-600" };
  }
}

export default function Integrations({ onNotify }) {
  const [integrations, setIntegrations] = useState([]);
  const [busy, setBusy] = useState(null);
  const popupRef = useRef(null);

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

  useEffect(() => {
    function onMessage(event) {
      if (event.data?.type !== "briefly:oauth-done") return;
      const int = event.data.integrationId;
      setBusy(null);
      if (event.data.ok) {
        onNotify("Connected successfully");
      }
      load();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [load, onNotify]);

  async function connect(int) {
    if (popupRef.current && !popupRef.current.closed) {
      popupRef.current.close();
    }
    setBusy(int.id);
    try {
      const { authorizeUrl, alreadyConnected } = await api.startIntegrationConnect(int.id);
      if (alreadyConnected) {
        setBusy(null);
        onNotify(`${int.name} is already connected`);
        return;
      }
      popupRef.current = window.open(
        authorizeUrl,
        "briefly-oauth",
        "width=460,height=640,left=200,top=120",
      );
      if (!popupRef.current) {
        setBusy(null);
        onNotify("Pop-up blocked. Please allow pop-ups for this site.", "error");
      }
    } catch (e) {
      setBusy(null);
      onNotify(e.message, "error");
    }
  }

  async function disconnect(int) {
    setBusy(int.id);
    try {
      await api.toggleIntegration(int.id, false);
      await load();
      onNotify(`${int.name} disconnected`);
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
            Connect the tools your team already uses. Each connection uses a
            secure OAuth consent flow.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((int) => {
          const token = tokenStatusMeta(int.tokenStatus);
          return (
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
                    onClick={() => (int.connected ? disconnect(int) : connect(int))}
                  >
                    {busy === int.id ? (
                      <RefreshCw size={14} strokeWidth={1.5} className="animate-spin" />
                    ) : int.connected ? (
                      <Unplug size={14} strokeWidth={1.5} />
                    ) : (
                      <Link2 size={14} strokeWidth={1.5} />
                    )}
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

                {int.connected && (
                  <div className="mt-3 space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Account</span>
                      <span className="text-zinc-300">{int.accountEmail || "—"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Scopes</span>
                      <span className="max-w-[60%] truncate text-right text-zinc-400">
                        {(int.scopes ?? []).join(", ") || "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Token</span>
                      <span className={token.className}>{token.label}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Expires</span>
                      <span className="text-zinc-400">{fmtDateTime(int.tokenExpiresAt)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Last synced</span>
                      <span className="text-zinc-400">{fmtDateTime(int.lastSyncedAt)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
