import { Router } from "express";
import { load, save } from "../store.js";
import { extractActionItems, summarize } from "../services/extractor.js";
import { requireAuth } from "./auth.js";

const router = Router();

function withMembers(m, members) {
  return { ...m, attendees: m.attendeeIds?.map((id) => members.find((x) => x.id === id)).filter(Boolean) ?? [] };
}

router.get("/", (req, res) => {
  const db = load();
  res.json(db.meetings.map((m) => withMembers(m, db.members)));
});

router.get("/:id", (req, res) => {
  const db = load();
  const meeting = db.meetings.find((m) => m.id === req.params.id);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });
  res.json(withMembers(meeting, db.members));
});

router.post("/", requireAuth, (req, res) => {
  const db = load();
  const { title, source = "Google Meet", attendeeIds = [], transcript = "" } = req.body ?? {};
  if (!title) return res.status(400).json({ error: "title is required" });

  const meeting = {
    id: `meet-${Date.now()}`,
    title,
    source,
    attendeeIds,
    transcript,
    startedAt: new Date().toISOString(),
    durationMin: 0,
    status: transcript ? "processing" : "recorded",
    summary: "",
  };
  db.meetings.unshift(meeting);
  save();
  res.status(201).json(meeting);
});

router.post("/:id/process", requireAuth, (req, res) => {
  const db = load();
  const meeting = db.meetings.find((m) => m.id === req.params.id);
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });

  const transcript = meeting.transcript || "";
  if (!transcript) return res.status(400).json({ error: "No transcript available to process" });

  const items = extractActionItems(transcript, meeting.id);
  const created = [];

  for (const item of items) {
    const rec = {
      id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...item,
      meetingId: meeting.id,
    };
    db.actionItems.push(rec);
    created.push(rec);
  }

  meeting.status = "processed";
  meeting.summary = summarize(transcript, items);

  const sentCount = pushToIntegrations(db, created);
  save();

  res.json({ meeting, items: created, integrationPushCount: sentCount });
});

function pushToIntegrations(db, items) {
  const active = db.integrations.filter((i) => i.connected && i.type === "task");
  for (const item of items.slice(0, active.length)) {
    item.syncedTo = active[Math.floor(Math.random() * active.length)].name;
  }
  return items.filter((i) => i.syncedTo).length;
}

export default router;
