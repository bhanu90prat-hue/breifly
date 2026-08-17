import { Router } from "express";
import { load, save } from "../store.js";
import { extractActionItems, summarize } from "../services/extractor.js";
import { requireAuth } from "./auth.js";

const router = Router();

function withMembers(m, members, actionItems) {
  return {
    ...m,
    attendees: m.attendeeIds?.map((id) => members.find((x) => x.id === id)).filter(Boolean) ?? [],
    actionItems: actionItems ?? [],
  };
}

router.get("/", requireAuth, (req, res) => {
  const db = load();
  const mine = db.meetings
    .filter((m) => m.ownerId === req.user.id)
    .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
  res.json(mine.map((m) => withMembers(m, db.members, itemsFor(db, m.id))));
});

router.get("/:id", requireAuth, (req, res) => {
  const db = load();
  const meeting = db.meetings.find((m) => m.id === req.params.id);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });
  if (meeting.ownerId !== req.user.id) {
    return res.status(403).json({ error: "You don't have access to this meeting" });
  }
  res.json(withMembers(meeting, db.members, itemsFor(db, meeting.id)));
});

router.post("/", requireAuth, (req, res) => {
  const db = load();
  const { title, source = "Google Meet", attendeeIds = [], transcript = "" } = req.body ?? {};
  if (!title) return res.status(400).json({ error: "title is required" });

  const meeting = {
    id: `meet-${Date.now()}`,
    ownerId: req.user.id,
    title,
    source,
    attendeeIds,
    transcript,
    startedAt: new Date().toISOString(),
    durationMin: 0,
    status: transcript ? "processing" : "recorded",
    summary: "",
    pushedTo: [],
  };
  db.meetings.unshift(meeting);
  save();
  res.status(201).json(meeting);
});

router.post("/:id/process", requireAuth, (req, res) => {
  const db = load();
  const meeting = db.meetings.find((m) => m.id === req.params.id);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });
  if (meeting.ownerId !== req.user.id) {
    return res.status(403).json({ error: "You don't have access to this meeting" });
  }

  const transcript = meeting.transcript || "";
  if (!transcript) return res.status(400).json({ error: "No transcript available to process" });

  const items = extractActionItems(transcript, meeting.id);
  const created = [];

  for (const item of items) {
    const rec = {
      id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...item,
      meetingId: meeting.id,
      ownerId: req.user.id,
      syncedTo: null,
      syncedAt: null,
    };
    db.actionItems.push(rec);
    created.push(rec);
  }

  meeting.status = "processed";
  meeting.summary = summarize(transcript, items);

  const pushedTools = pushToIntegrations(db, req.user.id, created);
  meeting.pushedTo = pushedTools;
  save();

  res.json({ meeting, items: created, integrationPushCount: pushedTools.length, pushedTo: pushedTools });
});

function itemsFor(db, meetingId) {
  return db.actionItems
    .filter((i) => i.meetingId === meetingId)
    .map((i) => ({
      ...i,
      assignee: i.assigneeId ? db.members.find((m) => m.id === i.assigneeId) ?? null : null,
    }));
}

function pushToIntegrations(db, ownerId, items) {
  const active = db.connections
    .filter((c) => c.ownerId === ownerId && c.connected && c.tokenExpiresAt && new Date(c.tokenExpiresAt) > new Date())
    .map((c) => db.integrations.find((i) => i.id === c.integrationId))
    .filter((i) => i && i.type === "task");

  if (active.length === 0) return [];

  const now = new Date().toISOString();
  const pushed = [];
  items.forEach((item, idx) => {
    const tool = active[idx % active.length];
    item.syncedTo = tool.name;
    item.syncedAt = now;
    item.syncedToId = tool.id;
    if (!pushed.includes(tool.name)) pushed.push(tool.name);
    const conn = db.connections.find(
      (c) => c.ownerId === ownerId && c.integrationId === tool.id,
    );
    if (conn) conn.lastSyncedAt = now;
  });
  return pushed;
}

export default router;
