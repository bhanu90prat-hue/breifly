import crypto from "node:crypto";
import { Router } from "express";
import { load, save } from "../store.js";
import { requireAuth } from "./auth.js";

const router = Router();

const AUTH_TTL_MS = 10 * 60 * 1000;

function tokenExpiry() {
  return new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
}

function findConnection(db, ownerId, integrationId) {
  return db.connections?.find(
    (c) => c.ownerId === ownerId && c.integrationId === integrationId,
  );
}

function connectionFor(db, ownerId, integrationId) {
  const int = db.integrations.find((i) => i.id === integrationId);
  const conn = findConnection(db, ownerId, integrationId);
  const connected = Boolean(conn?.connected);
  const expiresAt = conn?.tokenExpiresAt ? new Date(conn.tokenExpiresAt).getTime() : null;
  let tokenStatus = "none";
  if (connected && expiresAt) {
    const diff = expiresAt - Date.now();
    tokenStatus = diff < 0 ? "expired" : diff < 24 * 60 * 60 * 1000 ? "expiring_soon" : "valid";
  }
  return {
    ...int,
    connected,
    connectedAt: conn?.connectedAt ?? null,
    accountEmail: conn?.accountEmail ?? null,
    scopes: connected ? conn.scopes ?? int.scopes ?? [] : [],
    tokenExpiresAt: conn?.tokenExpiresAt ?? null,
    tokenStatus,
    lastSyncedAt: conn?.lastSyncedAt ?? null,
  };
}

router.get("/", requireAuth, (req, res) => {
  const db = load();
  res.json(db.integrations.map((i) => connectionFor(db, req.user.id, i.id)));
});

router.get("/status", requireAuth, (req, res) => {
  const db = load();
  const connected = db.connections.filter((c) => c.ownerId === req.user.id && c.connected);
  const byType = connected.reduce((acc, c) => {
    const int = db.integrations.find((i) => i.id === c.integrationId);
    const type = int?.type ?? "other";
    acc[type] = (acc[type] ?? 0) + 1;
    return acc;
  }, {});
  res.json({
    connectedCount: connected.length,
    byType,
    connected: connected.map((c) => {
      const int = db.integrations.find((i) => i.id === c.integrationId);
      return { ...int, ...c };
    }),
  });
});

router.post("/:id/connect", requireAuth, (req, res) => {
  const db = load();
  const int = db.integrations.find((i) => i.id === req.params.id);
  if (!int) return res.status(404).json({ error: "Integration not found" });

  const existing = findConnection(db, req.user.id, int.id);
  if (existing?.connected) {
    return res.json({
      authorizeUrl: null,
      alreadyConnected: true,
      integration: connectionFor(db, req.user.id, int.id),
    });
  }

  const state = crypto.randomBytes(24).toString("hex");
  db.oauthStates = db.oauthStates || [];
  db.oauthStates = db.oauthStates.filter(
    (s) => new Date(s.expiresAt).getTime() > Date.now(),
  );
  db.oauthStates.push({
    id: `oauth-${Date.now()}`,
    state,
    integrationId: int.id,
    ownerId: req.user.id,
    expiresAt: new Date(Date.now() + AUTH_TTL_MS).toISOString(),
  });
  save();
  res.json({ authorizeUrl: `/api/integrations/${int.id}/authorize?state=${state}`, alreadyConnected: false });
});

router.get("/:id/authorize", (req, res) => {
  const db = load();
  const int = db.integrations.find((i) => i.id === req.params.id);
  if (!int) return res.status(404).send("Integration not found");

  const pending = db.oauthStates?.find(
    (s) => s.state === String(req.query.state ?? "") && s.integrationId === int.id,
  );
  if (!pending) return res.status(400).send("Invalid or expired authorization request");

  if (new Date(pending.expiresAt).getTime() < Date.now()) {
    return res.status(400).send("This authorization request has expired. Please try again.");
  }

  const scopes = int.scopes ?? [];
  const action = `/api/integrations/${int.id}/callback`;

  res.type("html").send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Authorize Briefly · ${escapeHtml(int.name)}</title>
<style>
  * { box-sizing: border-box; margin: 0; }
  body {
    font-family: "Inter", system-ui, -apple-system, sans-serif;
    background: #0a0a0b; color: #d4d4d8; min-height: 100vh;
    display: flex; align-items: center; justify-content: center; padding: 24px;
  }
  .card {
    width: 100%; max-width: 420px; background: #18181b;
    border: 1px solid #27272a; border-radius: 16px; padding: 28px;
    box-shadow: 0 8px 32px rgba(0,0,0,.4);
  }
  .logo { display: flex; align-items: center; gap: 10px; }
  .logo-badge {
    width: 36px; height: 36px; border-radius: 10px; background: #6366f1;
    color: #fff; display: flex; align-items: center; justify-content: center;
    font-weight: 600; font-size: 16px;
  }
  .logo-name { font-weight: 600; color: #fafafa; font-size: 15px; }
  h1 { font-size: 16px; color: #fafafa; margin: 22px 0 4px; font-weight: 600; }
  p { font-size: 13px; color: #a1a1aa; line-height: 1.5; }
  .scopes { margin: 18px 0; border: 1px solid #27272a; border-radius: 10px; padding: 8px 14px; }
  .scope { padding: 8px 0; font-size: 13px; color: #d4d4d8; border-bottom: 1px solid #1f1f22; }
  .scope:last-child { border-bottom: none; }
  .scope small { display: block; color: #71717a; margin-top: 1px; }
  .actions { display: flex; gap: 10px; margin-top: 20px; }
  button {
    flex: 1; height: 40px; border-radius: 10px; border: none; cursor: pointer;
    font-size: 14px; font-weight: 500;
  }
  .allow { background: #6366f1; color: #fff; }
  .allow:hover { background: #4f46e5; }
  .deny { background: transparent; color: #a1a1aa; border: 1px solid #27272a; }
  .deny:hover { background: #1f1f22; color: #e4e4e7; }
  .meta { margin-top: 18px; font-size: 11px; color: #52525b; text-align: center; }
</style>
</head>
<body>
  <form class="card" method="POST" action="${action}">
    <input type="hidden" name="state" value="${escapeHtml(pending.state)}" />
    <div class="logo">
      <div class="logo-badge">${escapeHtml(int.icon || int.name[0])}</div>
      <div class="logo-name">${escapeHtml(int.name)}</div>
    </div>
    <h1>Connect Briefly</h1>
    <p>Briefly wants to access your <strong style="color:#e4e4e7">${escapeHtml(int.name)}</strong> account so action items can be pushed to it after each meeting.</p>
    <div class="scopes">
      ${scopes.map((s) => `<div class="scope">${escapeHtml(s.replace(":", " · "))}</div>`).join("")}
    </div>
    <div class="actions">
      <button class="deny" type="submit" name="decision" value="deny">Cancel</button>
      <button class="allow" type="submit" name="decision" value="allow">Authorize</button>
    </div>
    <div class="meta">Mock OAuth consent screen · Briefly demo</div>
  </form>
</body>
</html>`);
});

router.post("/:id/callback", (req, res) => {
  const db = load();
  const int = db.integrations.find((i) => i.id === req.params.id);
  if (!int) return res.status(404).send("Integration not found");

  const state = String(req.body?.state ?? "");
  const decision = String(req.body?.decision ?? "");
  const pending = db.oauthStates?.find(
    (s) => s.state === state && s.integrationId === int.id,
  );

  let ok = false;
  if (pending && decision === "allow" && new Date(pending.expiresAt).getTime() >= Date.now()) {
    const owner = db.members.find((m) => m.id === pending.ownerId);
    db.connections = db.connections || [];
    let conn = findConnection(db, pending.ownerId, int.id);
    if (!conn) {
      conn = {
        id: `conn-${int.id}-${pending.ownerId}`,
        ownerId: pending.ownerId,
        integrationId: int.id,
      };
      db.connections.push(conn);
    }
    conn.connected = true;
    conn.accountEmail = owner?.email ?? "member@briefly.app";
    conn.scopes = int.scopes ?? [];
    conn.tokenExpiresAt = tokenExpiry();
    conn.connectedAt = new Date().toISOString();
    conn.lastSyncedAt = new Date().toISOString();
    ok = true;
  }

  db.oauthStates = (db.oauthStates ?? []).filter((s) => s.state !== state);
  save();

  res.type("html").send(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><title>${ok ? "Connected" : "Not connected"}</title>
<style>body{font-family:system-ui,sans-serif;background:#0a0a0b;color:#d4d4d8;display:flex;align-items:center;justify-content:center;min-height:100vh}</style>
<script>
  try {
    if (window.opener) {
      window.opener.postMessage({ type: "briefly:oauth-done", integrationId: ${JSON.stringify(int.id)}, ok: ${ok} }, "*");
    }
  } catch (e) {}
  setTimeout(function () { window.close(); }, 600);
</script>
</head>
<body>
  <div style="text-align:center">
    <div style="font-size:40px">${ok ? "✓" : "✕"}</div>
    <p>${ok ? "Connected to " + escapeHtml(int.name) + "! You can close this window." : "Authorization cancelled. You can close this window."}</p>
  </div>
</body>
</html>`);
});

router.patch("/:id", requireAuth, (req, res) => {
  const db = load();
  const int = db.integrations.find((i) => i.id === req.params.id);
  if (!int) return res.status(404).json({ error: "Integration not found" });

  const { connected } = req.body ?? {};
  const conn = findConnection(db, req.user.id, int.id);
  if (typeof connected === "boolean") {
    if (connected) {
      // Connect via API only allowed through the OAuth flow.
      return res.status(400).json({ error: "Use the OAuth connect flow to connect this integration" });
    }
    if (conn) {
      conn.connected = false;
      conn.accountEmail = null;
      conn.scopes = [];
      conn.tokenExpiresAt = null;
      conn.connectedAt = null;
    }
  }
  save();
  res.json(connectionFor(db, req.user.id, int.id));
});

export default router;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
